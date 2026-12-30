from datetime import datetime, timezone
from pathlib import Path
from typing import Optional
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload

from database import get_db
from dependencies import require_candidate, require_hr
from models import (
    Application,
    CandidateProfile,
    Interview,
    InterviewerProfile,
    Job,
    Notification,
    User,
)
from schemas import (
    ApplicationCreateRequest,
    CandidateProfileUpdateRequest,
    HRInterviewCreateRequest,
    HRInterviewUpdateRequest,
    InterviewerProfileCreateRequest,
    InterviewerProfileDirectoryResponse,
)

router = APIRouter(tags=["HR & Candidate Interviews"])

UPLOAD_ROOT = Path(__file__).resolve().parent.parent / "uploads" / "resumes"


def _resolve_interviewer_user_id(db: Session, interviewer: InterviewerProfile) -> Optional[int]:
    if interviewer.user_id:
        return interviewer.user_id
    user = (
        db.query(User)
        .filter(
            func.lower(User.email) == interviewer.email.strip().lower(),
            User.role == "interviewer",
        )
        .first()
    )
    if user:
        interviewer.user_id = user.id
        return user.id
    return None


def _notify_interviewer(
    db: Session,
    interviewer: InterviewerProfile,
    title: str,
    message: str,
    notification_type: str = "interview",
) -> None:
    target_user_id = _resolve_interviewer_user_id(db, interviewer)
    if not target_user_id:
        return
    db.add(
        Notification(
            user_id=target_user_id,
            title=title,
            message=message,
            type=notification_type,
        )
    )


def _serialize_interview(interview: Interview) -> dict:
    app = interview.application
    candidate = app.candidate if app else None
    job = app.job if app else None
    interviewer = interview.interviewer
    return {
        "id": interview.id,
        "application_id": interview.application_id,
        "interviewer_id": interview.interviewer_id,
        "interviewer_name": interviewer.full_name if interviewer else None,
        "interviewer_email": interviewer.email if interviewer else None,
        "candidate_id": app.candidate_id if app else None,
        "candidate_name": candidate.full_name if candidate else (app.candidate_name if app else None),
        "candidate_email": candidate.email if candidate else (app.candidate_email if app else None),
        "job_id": job.id if job else None,
        "job_title": job.title if job else None,
        "round_name": interview.round_name,
        "scheduled_at": interview.scheduled_at,
        "meeting_link": interview.meeting_link,
        "status": interview.status,
        "feedback": interview.feedback,
        "current_stage": app.stage if app else None,
        "shortlist_status": app.shortlist_status if app else None,
        "final_decision": app.final_decision if app else None,
        "created_at": interview.created_at,
        "updated_at": interview.updated_at,
    }


@router.post("/hr/interviewers", response_model=InterviewerProfileDirectoryResponse)
def register_interviewer_profile(
    payload: InterviewerProfileCreateRequest,
    current_hr: User = Depends(require_hr),
    db: Session = Depends(get_db),
):
    email_lower = str(payload.email).strip().lower()
    existing = (
        db.query(InterviewerProfile)
        .filter(func.lower(InterviewerProfile.email) == email_lower)
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Interviewer profile already exists for this email")

    matched_user = (
        db.query(User)
        .filter(func.lower(User.email) == email_lower, User.role == "interviewer")
        .first()
    )

    profile = InterviewerProfile(
        user_id=matched_user.id if matched_user else None,
        full_name=payload.full_name.strip(),
        email=email_lower,
        phone=payload.phone.strip() if payload.phone else (matched_user.phone if matched_user else None),
        department=payload.department or "General",
        expertise=payload.expertise or "General",
        experience_years=payload.experience_years,
        availability=payload.availability,
        is_active=payload.is_active,
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


@router.get("/hr/interviewer-profiles", response_model=list[InterviewerProfileDirectoryResponse])
def list_interviewer_profiles(
    current_hr: User = Depends(require_hr),
    db: Session = Depends(get_db),
):
    interviewer_users = db.query(User).filter(User.role == "interviewer").all()
    existing_profiles = db.query(InterviewerProfile).all()
    by_email = {p.email.lower(): p for p in existing_profiles}
    created = False
    for user in interviewer_users:
        email_lower = user.email.lower()
        if email_lower not in by_email:
            profile = InterviewerProfile(
                user_id=user.id,
                full_name=user.full_name,
                email=email_lower,
                phone=user.phone,
                department=user.department or "General",
                expertise=user.expertise or "General",
                experience_years=0,
                availability="Available",
                is_active=True,
            )
            db.add(profile)
            by_email[email_lower] = profile
            created = True
        elif by_email[email_lower].user_id is None:
            by_email[email_lower].user_id = user.id
            created = True
    if created:
        db.commit()

    return (
        db.query(InterviewerProfile)
        .order_by(InterviewerProfile.created_at.desc())
        .all()
    )


@router.get("/hr/applications")
def list_hr_applications(
    job_id: Optional[int] = None,
    current_hr: User = Depends(require_hr),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Application)
        .join(Job, Application.job_id == Job.id)
        .options(
            joinedload(Application.candidate),
            joinedload(Application.job),
            joinedload(Application.interviews).joinedload(Interview.interviewer),
        )
        .filter(Job.created_by == current_hr.id)
    )
    if job_id is not None:
        query = query.filter(Application.job_id == job_id)

    apps = query.order_by(Application.created_at.desc()).all()
    return [
        {
            "id": app.id,
            "job_id": app.job_id,
            "job_title": app.job.title,
            "candidate_id": app.candidate_id,
            "candidate_name": app.candidate.full_name if app.candidate else app.candidate_name,
            "candidate_email": app.candidate.email if app.candidate else app.candidate_email,
            "current_stage": app.stage,
            "shortlist_status": app.shortlist_status,
            "final_decision": app.final_decision,
            "ai_score": app.ai_score,
            "ai_summary": app.ai_summary,
            "resume_url": app.resume_url,
            "created_at": app.created_at,
            "interviews": [_serialize_interview(item) for item in app.interviews],
        }
        for app in apps
    ]


@router.get("/hr/interviews")
def list_hr_interviews(
    job_id: Optional[int] = None,
    current_hr: User = Depends(require_hr),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Interview)
        .join(Application, Interview.application_id == Application.id)
        .join(Job, Application.job_id == Job.id)
        .options(
            joinedload(Interview.interviewer),
            joinedload(Interview.application).joinedload(Application.candidate),
            joinedload(Interview.application).joinedload(Application.job),
        )
        .filter(Job.created_by == current_hr.id)
    )
    if job_id is not None:
        query = query.filter(Application.job_id == job_id)

    interviews = query.order_by(Interview.scheduled_at.asc(), Interview.created_at.desc()).all()
    return [_serialize_interview(item) for item in interviews]


@router.post("/hr/interviews")
def create_hr_interview(
    payload: HRInterviewCreateRequest,
    current_hr: User = Depends(require_hr),
    db: Session = Depends(get_db),
):
    application = (
        db.query(Application)
        .options(joinedload(Application.candidate), joinedload(Application.job))
        .filter(Application.id == payload.application_id)
        .first()
    )
    if not application or application.job.created_by != current_hr.id:
        raise HTTPException(status_code=404, detail="Application not found")

    interviewer = (
        db.query(InterviewerProfile)
        .filter(InterviewerProfile.id == payload.interviewer_id)
        .first()
    )
    if not interviewer:
        raise HTTPException(status_code=404, detail="Interviewer profile not found")

    scheduled_at = payload.scheduled_at or datetime.now(timezone.utc)

    interview = Interview(
        application_id=application.id,
        interviewer_id=interviewer.id,
        round_name=payload.round_name,
        scheduled_at=scheduled_at,
        meeting_link=payload.meeting_link,
        status=payload.status,
        feedback=payload.feedback,
    )
    application.stage = payload.round_name

    db.add(interview)
    db.flush()

    candidate_name = application.candidate.full_name if application.candidate else application.candidate_name
    when_label = scheduled_at.strftime("%d %b %Y %H:%M UTC")
    _notify_interviewer(
        db,
        interviewer,
        title="New Interview Assigned",
        message=(
            f"You have been assigned {candidate_name} for "
            f"{payload.round_name} ({application.job.title}) — {when_label}."
        ),
        notification_type="interview_assigned",
    )

    db.commit()
    db.refresh(interview)
    return _serialize_interview(interview)


@router.patch("/hr/interviews/{interview_id}")
def update_hr_interview(
    interview_id: int,
    payload: HRInterviewUpdateRequest,
    current_hr: User = Depends(require_hr),
    db: Session = Depends(get_db),
):
    interview = (
        db.query(Interview)
        .options(
            joinedload(Interview.interviewer),
            joinedload(Interview.application).joinedload(Application.candidate),
            joinedload(Interview.application).joinedload(Application.job),
        )
        .filter(Interview.id == interview_id)
        .first()
    )
    if not interview or interview.application.job.created_by != current_hr.id:
        raise HTTPException(status_code=404, detail="Interview not found")

    updates = payload.model_dump(exclude_unset=True)
    previous_status = interview.status
    previous_scheduled_at = interview.scheduled_at

    if "interviewer_id" in updates and updates["interviewer_id"] is not None:
        new_interviewer = (
            db.query(InterviewerProfile)
            .filter(InterviewerProfile.id == updates["interviewer_id"])
            .first()
        )
        if not new_interviewer:
            raise HTTPException(status_code=404, detail="Interviewer profile not found")
        interview.interviewer_id = new_interviewer.id
        interview.interviewer = new_interviewer

    for field in ("round_name", "scheduled_at", "meeting_link", "status", "feedback"):
        if field in updates and updates[field] is not None:
            setattr(interview, field, updates[field])

    if "current_stage" in updates and updates["current_stage"]:
        interview.application.stage = updates["current_stage"]
    elif "round_name" in updates and updates["round_name"]:
        interview.application.stage = updates["round_name"]

    if "final_decision" in updates and updates["final_decision"]:
        interview.application.final_decision = updates["final_decision"]

    candidate_name = (
        interview.application.candidate.full_name
        if interview.application.candidate
        else interview.application.candidate_name
    )
    job_title = interview.application.job.title
    interviewer = interview.interviewer

    if interviewer:
        if updates.get("status") == "cancelled" and previous_status != "cancelled":
            _notify_interviewer(
                db,
                interviewer,
                title="Interview Cancelled",
                message=f"The {interview.round_name} interview with {candidate_name} ({job_title}) was cancelled by HR.",
                notification_type="interview_cancelled",
            )
        elif (
            ("scheduled_at" in updates and updates["scheduled_at"] != previous_scheduled_at)
            or "interviewer_id" in updates
            or "meeting_link" in updates
        ):
            when_label = (
                interview.scheduled_at.strftime("%d %b %Y %H:%M UTC")
                if interview.scheduled_at
                else "TBD"
            )
            _notify_interviewer(
                db,
                interviewer,
                title="Interview Updated / Rescheduled",
                message=(
                    f"{interview.round_name} with {candidate_name} ({job_title}) "
                    f"was updated — Schedule: {when_label}."
                ),
                notification_type="interview_updated",
            )

    db.commit()
    db.refresh(interview)
    return _serialize_interview(interview)


@router.get("/candidate/profile")
def get_candidate_profile(
    current_candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.user_id == current_candidate.id)
        .first()
    )
    raw_skills = profile.skills if profile and profile.skills else ""
    skills_list = [s.strip() for s in raw_skills.split(",") if s.strip()] if isinstance(raw_skills, str) else list(raw_skills)
    return {
        "user_id": current_candidate.id,
        "full_name": current_candidate.full_name,
        "email": current_candidate.email,
        "phone": (profile.phone if profile and profile.phone else current_candidate.phone),
        "location": profile.location if profile else None,
        "headline": profile.headline if profile else None,
        "experience_years": profile.experience_years if profile else 0,
        "skills": skills_list,
        "education": profile.education if profile else None,
        "portfolio_url": profile.portfolio_url if profile else None,
        "resume_url": profile.resume_url if profile else None,
        "resume_file_name": profile.resume_filename if profile else None,
    }


@router.put("/candidate/profile")
def update_candidate_profile(
    payload: CandidateProfileUpdateRequest,
    current_candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.user_id == current_candidate.id)
        .first()
    )
    if not profile:
        profile = CandidateProfile(user_id=current_candidate.id)
        db.add(profile)

    profile.phone = payload.phone
    profile.location = payload.location
    profile.headline = payload.headline
    profile.experience_years = payload.experience_years
    profile.skills = ", ".join(payload.skills)
    profile.education = payload.education
    profile.portfolio_url = payload.portfolio_url
    if payload.phone is not None:
        current_candidate.phone = payload.phone

    db.commit()
    db.refresh(profile)
    return {
        "user_id": current_candidate.id,
        "full_name": current_candidate.full_name,
        "email": current_candidate.email,
        "phone": profile.phone,
        "location": profile.location,
        "headline": profile.headline,
        "experience_years": profile.experience_years,
        "skills": payload.skills,
        "education": profile.education,
        "portfolio_url": profile.portfolio_url,
        "resume_url": profile.resume_url,
        "resume_file_name": profile.resume_filename,
    }


@router.post("/candidate/resume")
async def upload_candidate_resume(
    file: UploadFile = File(...),
    current_candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    extension = Path(file.filename or "").suffix.lower()
    if extension not in {".pdf", ".docx"}:
        raise HTTPException(status_code=400, detail="Only PDF and DOCX resumes are supported")

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="Uploaded resume is empty")

    UPLOAD_ROOT.mkdir(parents=True, exist_ok=True)
    stored_name = f"candidate-{current_candidate.id}-{uuid4().hex[:12]}{extension}"
    target = UPLOAD_ROOT / stored_name
    target.write_bytes(content)

    resume_url = f"/uploads/resumes/{stored_name}"

    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.user_id == current_candidate.id)
        .first()
    )
    if not profile:
        profile = CandidateProfile(user_id=current_candidate.id, experience_years=0)
        db.add(profile)

    profile.resume_url = resume_url
    profile.resume_filename = file.filename or stored_name
    db.commit()
    db.refresh(profile)
    return {
        "resume_url": profile.resume_url,
        "resume_file_name": profile.resume_filename,
    }


@router.post("/candidate/applications")
def apply_for_job(
    payload: ApplicationCreateRequest,
    current_candidate: User = Depends(require_candidate),
    db: Session = Depends(get_db),
):
    job = (
        db.query(Job)
        .filter(Job.id == payload.job_id, Job.publication_status == "published")
        .first()
    )
    if not job:
        raise HTTPException(status_code=404, detail="Published job not found")

    existing = (
        db.query(Application)
        .filter(
            Application.job_id == payload.job_id,
            Application.candidate_id == current_candidate.id,
        )
        .first()
    )
    if existing:
        raise HTTPException(status_code=409, detail="Already applied to this job")

    profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.user_id == current_candidate.id)
        .first()
    )
    application = Application(
        job_id=job.id,
        candidate_id=current_candidate.id,
        candidate_name=current_candidate.full_name,
        candidate_email=current_candidate.email,
        stage="Application Review",
        shortlist_status="pending",
        final_decision="pending",
        resume_url=profile.resume_url if profile else None,
        resume_text=profile.resume_text if profile else None,
    )
    db.add(application)
    db.commit()
    db.refresh(application)
    return {
        "id": application.id,
        "job_id": application.job_id,
        "candidate_id": application.candidate_id,
        "current_stage": application.stage,
        "shortlist_status": application.shortlist_status,
        "final_decision": application.final_decision,
        "resume_url": application.resume_url,
        "created_at": application.created_at,
    }
