
import os
import re
import hmac
from io import BytesIO
from pathlib import Path
from uuid import uuid4
from datetime import datetime, timedelta, timezone

import jwt
from jwt.exceptions import InvalidTokenError

from fastapi import (
    FastAPI,
    Depends,
    HTTPException,
    UploadFile,
    File,
)
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from sqlalchemy import func
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from pwdlib import PasswordHash
from dotenv import load_dotenv

from supabase import create_client
from pypdf import PdfReader
from docx import Document

from database import Base, engine, get_db
from dependencies import (
    JWT_ALGORITHM,
    JWT_SECRET_KEY,
    get_current_user,
    require_hr,
    require_interviewer,
)
from models import User, Job, InterviewerProfile
from routers import hr_interviews, interviewer
from schemas import (
    RegisterRequest,
    LoginRequest,
    UserResponse,
    TokenResponse,
    HRProfileUpdateRequest,
    HRPasswordChangeRequest,
    InterviewerProfileUpdateRequest,
    JobCreateRequest,
    JobUpdateRequest,
    JobResponse,
    JobStatusUpdate,
)

# ==========================================
# ENVIRONMENT AND CONFIGURATION
# ==========================================

load_dotenv()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")

ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
)

SUPABASE_URL = os.getenv("SUPABASE_URL", "").strip().rstrip("/")
SUPABASE_SERVICE_ROLE_KEY = os.getenv(
    "SUPABASE_SERVICE_ROLE_KEY"
)

JD_BUCKET = "jd-documents"
MAX_JD_SIZE = 10 * 1024 * 1024  # 10 MB

# Initialize Supabase Storage client.
# The service-role key must remain on the backend only.
supabase = None

if SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY:
    supabase = create_client(
        SUPABASE_URL,
        SUPABASE_SERVICE_ROLE_KEY
    )


# ==========================================
# FASTAPI INITIALIZATION
# ==========================================

app = FastAPI(title="Talentrix API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

UPLOADS_DIR = Path(__file__).resolve().parent / "uploads"
(UPLOADS_DIR / "resumes").mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")

app.include_router(interviewer.router)
app.include_router(hr_interviews.router)

password_hash = PasswordHash.recommended()


# ==========================================
# AUTHENTICATION HELPERS
# ==========================================

def create_access_token(user):
    if not JWT_SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="JWT secret key is not configured"
        )

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user.id),
        "role": user.role,
        "exp": expire
    }

    return jwt.encode(
        payload,
        JWT_SECRET_KEY,
        algorithm=JWT_ALGORITHM
    )


get_current_hr = require_hr
get_current_interviewer = require_interviewer


def get_supabase_client():
    if supabase is None:
        raise HTTPException(
            status_code=500,
            detail="Supabase Storage credentials are not configured"
        )

    return supabase


# ==========================================
# JD DOCUMENT HELPERS
# ==========================================

def extract_jd_text(file_bytes, extension):
    if extension == ".pdf":
        reader = PdfReader(BytesIO(file_bytes))

        extracted_text = "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        )

    elif extension == ".docx":
        document = Document(BytesIO(file_bytes))

        extracted_text = "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
        )

    else:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are supported"
        )

    if not extracted_text.strip():
        raise HTTPException(
            status_code=422,
            detail=(
                "Could not extract text from this document. "
                "Please upload a text-based PDF or DOCX file."
            )
        )

    return extracted_text.strip()


def remove_storage_file(storage_path):
    """Best-effort removal of an old JD file from the private bucket."""

    if not storage_path or supabase is None:
        return

    try:
        supabase.storage.from_(JD_BUCKET).remove([storage_path])
    except Exception:
        # The database operation should not fail because cleanup failed.
        pass


# ==========================================
# HOME
# ==========================================

@app.get("/")
def home():
    return {"message": "Talentrix API is running"}


# ==========================================
# AUTH APIs
# ==========================================

@app.post("/auth/register", response_model=UserResponse)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    email = str(data.email).strip().lower()

    if not re.search(r"[A-Z]", data.password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one uppercase letter"
        )

    if not re.search(r"[^A-Za-z0-9]", data.password):
        raise HTTPException(
            status_code=400,
            detail="Password must contain at least one special character"
        )

    if data.role == "hr":
        expected_code = os.getenv("HR_ACCESS_CODE")

    elif data.role == "interviewer":
        expected_code = os.getenv("INTERVIEWER_ACCESS_CODE")

    else:
        expected_code = None

    if data.role in ["hr", "interviewer"]:
        if not expected_code:
            raise HTTPException(
                status_code=500,
                detail="Access code is not configured on the server"
            )

        if not data.access_code or not hmac.compare_digest(
            data.access_code,
            expected_code
        ):
            raise HTTPException(
                status_code=403,
                detail="Invalid access code"
            )

    # Interviewer registration requires a phone number.
    if data.role == "interviewer":
        if not data.phone or not data.phone.strip():
            raise HTTPException(
                status_code=400,
                detail="Phone number is required for interviewer registration"
            )

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = User(
        full_name=data.full_name.strip(),
        email=email,
        password_hash=password_hash.hash(data.password),
        role=data.role,
        phone=data.phone.strip() if data.phone else None
    )

    db.add(new_user)

    try:
        db.flush()

        # Auto-link existing HR-created InterviewerProfile or create one.
        if new_user.role == "interviewer":
            existing_profile = (
                db.query(InterviewerProfile)
                .filter(func.lower(InterviewerProfile.email) == email)
                .first()
            )
            if existing_profile:
                existing_profile.user_id = new_user.id
                if new_user.phone and not existing_profile.phone:
                    existing_profile.phone = new_user.phone
                if not existing_profile.full_name:
                    existing_profile.full_name = new_user.full_name
            else:
                db.add(
                    InterviewerProfile(
                        user_id=new_user.id,
                        full_name=new_user.full_name,
                        email=email,
                        phone=new_user.phone,
                        department=new_user.department or "General",
                        expertise=new_user.expertise or "General",
                        experience_years=0,
                        availability="Available",
                        is_active=True,
                    )
                )

        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    return new_user


@app.post("/auth/login", response_model=TokenResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    email = str(data.email).strip().lower()

    user = db.query(User).filter(
        User.email == email
    ).first()

    if not user or not password_hash.verify(
        data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    access_token = create_access_token(user)

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }


@app.get("/auth/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user)
):
    return current_user


# ==========================================
# HR PROFILE APIs
# ==========================================

@app.get("/hr/profile", response_model=UserResponse)
def get_hr_profile(
    current_hr: User = Depends(get_current_hr)
):
    return current_hr


@app.put("/hr/profile", response_model=UserResponse)
def update_hr_profile(
    data: HRProfileUpdateRequest,
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    email = str(data.email).strip().lower()

    existing_user = db.query(User).filter(
        User.email == email,
        User.id != current_hr.id
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="This email is already registered to another account"
        )

    current_hr.full_name = data.full_name.strip()
    current_hr.email = email
    current_hr.phone = data.phone.strip() if data.phone else None

    try:
        db.commit()
        db.refresh(current_hr)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail=(
                "Unable to update profile because the email already exists"
            )
        )

    return current_hr


@app.put("/hr/change-password")
def change_hr_password(
    data: HRPasswordChangeRequest,
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    if not password_hash.verify(
        data.current_password,
        current_hr.password_hash
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect"
        )

    if data.current_password == data.new_password:
        raise HTTPException(
            status_code=400,
            detail="New password must be different from current password"
        )

    if not re.search(r"[A-Z]", data.new_password):
        raise HTTPException(
            status_code=400,
            detail="New password must contain at least one uppercase letter"
        )

    if not re.search(r"[^A-Za-z0-9]", data.new_password):
        raise HTTPException(
            status_code=400,
            detail="New password must contain at least one special character"
        )

    current_hr.password_hash = password_hash.hash(data.new_password)

    db.commit()

    return {"message": "Password updated successfully"}


# ==========================================
# HR INTERVIEWER DIRECTORY API
# ==========================================

@app.get("/hr/interviewers", response_model=list[UserResponse])
def get_interviewers(
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    interviewers = db.query(User).filter(
        User.role == "interviewer"
    ).order_by(
        User.created_at.desc()
    ).all()

    return interviewers


# ==========================================
# INTERVIEWER PROFILE APIs
# ==========================================

@app.get("/interviewer/profile", response_model=UserResponse)
def get_interviewer_profile(
    current_interviewer: User = Depends(get_current_interviewer)
):
    return current_interviewer


@app.put("/interviewer/profile", response_model=UserResponse)
def update_interviewer_profile(
    data: InterviewerProfileUpdateRequest,
    current_interviewer: User = Depends(get_current_interviewer),
    db: Session = Depends(get_db)
):
    email = str(data.email).strip().lower()

    existing_user = db.query(User).filter(
        User.email == email,
        User.id != current_interviewer.id
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="This email is already registered to another account"
        )

    current_interviewer.full_name = data.full_name.strip()
    current_interviewer.email = email
    current_interviewer.phone = data.phone.strip()
    current_interviewer.expertise = data.expertise
    current_interviewer.experience = data.experience
    current_interviewer.department = data.department
    current_interviewer.location = data.location

    linked_profile = (
        db.query(InterviewerProfile)
        .filter(
            (InterviewerProfile.user_id == current_interviewer.id)
            | (func.lower(InterviewerProfile.email) == email)
        )
        .first()
    )
    if linked_profile:
        linked_profile.user_id = current_interviewer.id
        linked_profile.full_name = current_interviewer.full_name
        linked_profile.email = email
        linked_profile.phone = current_interviewer.phone
        if data.expertise:
            linked_profile.expertise = data.expertise
        if data.department:
            linked_profile.department = data.department

    try:
        db.commit()
        db.refresh(current_interviewer)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Unable to update interviewer profile"
        )

    return current_interviewer


# ==========================================
# HR JOB MANAGEMENT APIs
# ==========================================

@app.post("/hr/jobs", response_model=JobResponse)
def create_job(
    data: JobCreateRequest,
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    job_data = data.model_dump()

    new_job = Job(
        **job_data,
        created_by=current_hr.id,
        published_at=(
            datetime.now(timezone.utc)
            if data.publication_status == "published"
            else None
        )
    )

    db.add(new_job)
    db.commit()
    db.refresh(new_job)

    return new_job


@app.get("/hr/jobs", response_model=list[JobResponse])
def get_hr_jobs(
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    return db.query(Job).filter(
        Job.created_by == current_hr.id
    ).order_by(
        Job.created_at.desc()
    ).all()


@app.get("/hr/jobs/{job_id}", response_model=JobResponse)
def get_hr_job(
    job_id: int,
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.created_by == current_hr.id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    return job


@app.put("/hr/jobs/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    data: JobUpdateRequest,
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.created_by == current_hr.id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    job_data = data.model_dump()

    for field, value in job_data.items():
        setattr(job, field, value)

    if data.publication_status == "published" and job.published_at is None:
        job.published_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(job)

    return job


# Upload a PDF or DOCX job description for an existing job.
@app.post("/hr/jobs/{job_id}/jd", response_model=JobResponse)
async def upload_job_description(
    job_id: int,
    file: UploadFile = File(...),
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    storage_client = get_supabase_client()

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.created_by == current_hr.id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    original_filename = Path(
        file.filename or "job_description"
    ).name

    extension = Path(original_filename).suffix.lower()

    allowed_types = {
        ".pdf": "application/pdf",
        ".docx": (
            "application/vnd.openxmlformats-officedocument."
            "wordprocessingml.document"
        )
    }

    if extension not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )

    file_bytes = await file.read(MAX_JD_SIZE + 1)

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(file_bytes) > MAX_JD_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size must not exceed 10 MB"
        )

    extracted_text = extract_jd_text(file_bytes, extension)

    safe_filename = re.sub(
        r"[^A-Za-z0-9._-]",
        "_",
        original_filename
    )

    storage_path = (
        f"jobs/{job.id}/{uuid4().hex}_{safe_filename}"
    )

    content_type = allowed_types[extension]

    try:
        storage_client.storage.from_(JD_BUCKET).upload(
            storage_path,
            file_bytes,
            file_options={
                "content-type": content_type,
                "upsert": "false"
            }
        )

    except Exception as e:
        print("JD UPLOAD ERROR:", repr(e))

        raise HTTPException(
            status_code=500,
            detail=f"JD upload failed: {str(e)}"
        )

    old_storage_path = job.jd_file_path

    job.jd_file_path = storage_path
    job.jd_file_name = original_filename
    job.jd_file_type = content_type
    job.jd_text = extracted_text

    try:
        db.commit()
        db.refresh(job)

    except Exception:
        db.rollback()
        remove_storage_file(storage_path)

        raise HTTPException(
            status_code=500,
            detail="Unable to save JD document details in the database"
        )

    if old_storage_path:
        remove_storage_file(old_storage_path)

    return job


# Generate a short-lived signed URL for the private JD document.
@app.get("/hr/jobs/{job_id}/jd")
def get_job_description(
    job_id: int,
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    storage_client = get_supabase_client()

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.created_by == current_hr.id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    if not job.jd_file_path:
        raise HTTPException(
            status_code=404,
            detail="No JD document has been uploaded for this job"
        )

    try:
        result = storage_client.storage.from_(JD_BUCKET).create_signed_url(
            job.jd_file_path,
            300
        )

        if isinstance(result, dict):
            signed_url = (
                result.get("signedURL")
                or result.get("signedUrl")
                or result.get("signed_url")
            )

        else:
            signed_url = (
                getattr(result, "signed_url", None)
                or getattr(result, "signedURL", None)
            )

        if not signed_url:
            raise ValueError("Supabase did not return a signed URL")

        if signed_url.startswith("/"):
            signed_url = SUPABASE_URL.rstrip("/") + signed_url

        return {
            "file_name": job.jd_file_name,
            "file_url": signed_url,
            "expires_in_seconds": 300
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to generate the JD document URL"
        )


@app.delete("/hr/jobs/{job_id}")
def delete_job(
    job_id: int,
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.created_by == current_hr.id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    old_storage_path = job.jd_file_path

    db.delete(job)
    db.commit()

    if old_storage_path:
        remove_storage_file(old_storage_path)

    return {"message": "Job deleted successfully"}


@app.patch("/hr/jobs/{job_id}/status", response_model=JobResponse)
def update_job_status(
    job_id: int,
    data: JobStatusUpdate,
    current_hr: User = Depends(get_current_hr),
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.created_by == current_hr.id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    updates = data.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=400,
            detail="No status changes provided"
        )

    if (
        updates.get("publication_status") == "published"
        and job.publication_status != "published"
    ):
        job.published_at = datetime.now(timezone.utc)

    for field, value in updates.items():
        setattr(job, field, value)

    db.commit()
    db.refresh(job)

    return job


# ==========================================
# PUBLIC / CANDIDATE JOB APIs
# ==========================================

@app.get("/jobs", response_model=list[JobResponse])
def get_published_jobs(
    db: Session = Depends(get_db)
):
    return db.query(Job).filter(
        Job.publication_status == "published"
    ).order_by(
        Job.published_at.desc()
    ).all()


@app.get("/jobs/{job_id}", response_model=JobResponse)
def get_public_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    job = db.query(Job).filter(
        Job.id == job_id,
        Job.publication_status == "published"
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    return job
