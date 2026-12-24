
from datetime import date, datetime
from typing import Optional, List, Literal

from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ==========================================
# AUTHENTICATION SCHEMAS
# ==========================================

class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8)
    role: Literal["candidate", "hr", "interviewer"]
    access_code: Optional[str] = None
    phone: Optional[str] = Field(default=None, max_length=20)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    phone: Optional[str] = None

    # Interviewer professional details
    expertise: Optional[str] = None
    experience: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ==========================================
# HR PROFILE SCHEMAS
# ==========================================

class HRProfileUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=20)


class HRPasswordChangeRequest(BaseModel):
    current_password: str = Field(..., min_length=1)
    new_password: str = Field(..., min_length=8)


# ==========================================
# INTERVIEWER PROFILE SCHEMAS
# ==========================================

class InterviewerProfileUpdateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: str = Field(..., min_length=7, max_length=20)

    expertise: Optional[str] = None
    experience: Optional[str] = Field(default=None, max_length=100)
    department: Optional[str] = Field(default=None, max_length=100)
    location: Optional[str] = Field(default=None, max_length=150)


# ==========================================
# JOB MANAGEMENT SCHEMAS
# ==========================================

class JobCreateRequest(BaseModel):
    # Basic job information
    title: str = Field(..., min_length=2, max_length=150)
    department: str = Field(..., min_length=2, max_length=100)
    location: str = Field(..., min_length=2, max_length=150)

    employment_type: str = Field(..., min_length=2, max_length=50)
    work_mode: str = Field(default="On-site", max_length=50)

    experience: str = Field(..., min_length=1, max_length=100)
    salary: Optional[str] = Field(default=None, max_length=100)

    vacancies: int = Field(default=1, ge=1)

    # Job description
    description: str = Field(default="")
    responsibilities: Optional[str] = None
    qualifications: Optional[str] = None

    skills: List[str] = Field(default_factory=list)

    # ======================================
    # JOB ELIGIBILITY CRITERIA
    # ======================================

    candidate_type: Literal[
        "fresher", "experienced", "both"
    ] = "both"

    # Fresher eligibility
    tenth_min_percentage: Optional[float] = Field(
        default=None, ge=0, le=100
    )
    twelfth_min_percentage: Optional[float] = Field(
        default=None, ge=0, le=100
    )

    ug_min_percentage: Optional[float] = Field(
        default=None, ge=0, le=100
    )
    ug_min_cgpa: Optional[float] = Field(
        default=None, ge=0
    )

    pg_min_percentage: Optional[float] = Field(
        default=None, ge=0, le=100
    )
    pg_min_cgpa: Optional[float] = Field(
        default=None, ge=0
    )

    max_active_backlogs: Optional[int] = Field(
        default=None, ge=0
    )
    max_history_backlogs: Optional[int] = Field(
        default=None, ge=0
    )

    eligible_graduation_years: List[int] = Field(
        default_factory=list
    )
    eligible_degrees: List[str] = Field(
        default_factory=list
    )

    # Experienced candidate eligibility
    min_relevant_experience: Optional[float] = Field(
        default=None, ge=0
    )
    required_education: Optional[str] = None
    other_eligibility: Optional[str] = None

    # Important dates
    application_deadline: Optional[date] = None
    recruitment_deadline: Optional[date] = None

    # Job lifecycle
    publication_status: Literal[
        "draft", "published", "archived"
    ] = "draft"

    application_status: Literal[
        "open", "closed"
    ] = "open"

    recruitment_status: Literal[
        "in_progress", "completed"
    ] = "in_progress"


class JobUpdateRequest(JobCreateRequest):
    pass


class JobResponse(BaseModel):
    id: int

    # Basic job information
    title: str
    department: str
    location: str

    employment_type: str
    work_mode: str

    experience: str
    salary: Optional[str]
    vacancies: int

    # Job description
    description: str
    responsibilities: Optional[str]
    qualifications: Optional[str]

    # JD document information
    jd_file_path: Optional[str] = None
    jd_file_name: Optional[str] = None
    jd_file_type: Optional[str] = None
    jd_text: Optional[str] = None

    skills: List[str]

    # ======================================
    # JOB ELIGIBILITY CRITERIA
    # ======================================

    candidate_type: str = "both"

    tenth_min_percentage: Optional[float] = None
    twelfth_min_percentage: Optional[float] = None

    ug_min_percentage: Optional[float] = None
    ug_min_cgpa: Optional[float] = None

    pg_min_percentage: Optional[float] = None
    pg_min_cgpa: Optional[float] = None

    max_active_backlogs: Optional[int] = None
    max_history_backlogs: Optional[int] = None

    eligible_graduation_years: List[int] = Field(
        default_factory=list
    )
    eligible_degrees: List[str] = Field(
        default_factory=list
    )

    min_relevant_experience: Optional[float] = None
    required_education: Optional[str] = None
    other_eligibility: Optional[str] = None

    # Important dates
    application_deadline: Optional[date]
    recruitment_deadline: Optional[date]

    # Job status
    publication_status: str
    application_status: str
    recruitment_status: str

    # Ownership and timestamps
    created_by: int
    published_at: Optional[datetime]
    created_at: Optional[datetime]
    updated_at: Optional[datetime]

    model_config = ConfigDict(from_attributes=True)


class JobStatusUpdate(BaseModel):
    publication_status: Optional[
        Literal["draft", "published", "archived"]
    ] = None

    application_status: Optional[
        Literal["open", "closed"]
    ] = None

    recruitment_status: Optional[
        Literal["in_progress", "completed"]
    ] = None
