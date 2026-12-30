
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


# ==========================================
# INTERVIEWER, APPLICATION & NOTIFICATION SCHEMAS
# ==========================================

CORE_STAGES = Literal[
    "Application Review",
    "HR Round",
    "Technical Round",
    "Final Round",
]

ALL_STAGES = Literal[
    "Application Review",
    "HR Round",
    "Technical Round",
    "Final Round",
    "Selected",
    "Rejected",
]

INTERVIEW_STATUSES = Literal[
    "pending",
    "scheduled",
    "completed",
    "cancelled",
]


class InterviewerProfileCreateRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=30)
    department: str = Field(default="General", max_length=100)
    expertise: str = Field(default="General", max_length=255)
    experience_years: int = Field(default=0, ge=0)
    availability: Optional[str] = Field(default="Available", max_length=255)
    is_active: bool = True


class InterviewerProfileDirectoryResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    department: str
    expertise: str
    experience_years: int
    availability: Optional[str] = None
    is_active: bool = True

    model_config = ConfigDict(from_attributes=True)


class CandidateProfileUpdateRequest(BaseModel):
    phone: Optional[str] = Field(default=None, max_length=30)
    location: Optional[str] = Field(default=None, max_length=120)
    headline: Optional[str] = Field(default=None, max_length=150)
    experience_years: int = Field(default=0, ge=0)
    skills: List[str] = Field(default_factory=list)
    education: Optional[str] = Field(default=None, max_length=255)
    portfolio_url: Optional[str] = Field(default=None, max_length=500)


class ApplicationCreateRequest(BaseModel):
    job_id: int
    notes: Optional[str] = None


class HRInterviewCreateRequest(BaseModel):
    application_id: int
    interviewer_id: int
    round_name: CORE_STAGES = "Application Review"
    scheduled_at: Optional[datetime] = None
    meeting_link: Optional[str] = Field(default=None, max_length=500)
    status: INTERVIEW_STATUSES = "scheduled"
    feedback: Optional[str] = None


class HRInterviewUpdateRequest(BaseModel):
    interviewer_id: Optional[int] = None
    round_name: Optional[CORE_STAGES] = None
    scheduled_at: Optional[datetime] = None
    meeting_link: Optional[str] = Field(default=None, max_length=500)
    status: Optional[INTERVIEW_STATUSES] = None
    feedback: Optional[str] = None
    current_stage: Optional[ALL_STAGES] = None
    final_decision: Optional[str] = Field(default=None, max_length=20)


class InterviewFeedbackRequest(BaseModel):
    feedback: str = Field(..., min_length=1)
    status: Optional[Literal["scheduled", "completed", "cancelled"]] = None
    round_name: Optional[CORE_STAGES] = None


class NotificationResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    title: str
    message: str
    type: str
    is_read: bool
    created_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)


class InterviewRoundSummary(BaseModel):
    id: int
    application_id: int
    interviewer_id: Optional[int] = None
    interviewer_name: Optional[str] = None
    round_name: str
    scheduled_at: Optional[datetime] = None
    meeting_link: Optional[str] = None
    status: str
    feedback: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class AssignedCandidateResponse(BaseModel):
    application_id: int
    candidate_id: Optional[int] = None
    candidate_name: str
    candidate_email: EmailStr
    phone: Optional[str] = None
    location: Optional[str] = None
    headline: Optional[str] = None
    experience_years: Optional[int] = None
    skills: List[str] = Field(default_factory=list)
    education: Optional[str] = None
    portfolio_url: Optional[str] = None
    resume_url: Optional[str] = None
    resume_file_name: Optional[str] = None
    resume_text: Optional[str] = None
    ai_score: Optional[int] = None
    ai_summary: Optional[str] = None
    job_id: int
    job_title: str
    job_department: str
    job_location: str
    current_stage: str
    application_status: str
    final_decision: Optional[str] = None
    applied_at: Optional[datetime] = None
    rounds: List[InterviewRoundSummary] = Field(default_factory=list)


class StageInterviewItem(BaseModel):
    interview_id: int
    application_id: int
    candidate_id: Optional[int] = None
    candidate_name: str
    candidate_email: EmailStr
    job_id: int
    job_title: str
    job_department: str
    current_stage: str
    round_name: str
    scheduled_at: Optional[datetime] = None
    meeting_link: Optional[str] = None
    status: str
    feedback: Optional[str] = None
    resume_url: Optional[str] = None
    updated_at: Optional[datetime] = None


class InterviewerDashboardCounts(BaseModel):
    assigned_candidates: int
    upcoming_interviews_count: int
    completed_or_past_count: int
    unread_notifications: int


class InterviewerDashboardSummaryResponse(BaseModel):
    counts: InterviewerDashboardCounts
    assigned_candidates: List[AssignedCandidateResponse]
    upcoming_interviews: List[StageInterviewItem]
    calendar_interviews: List[StageInterviewItem]
    notifications: List[NotificationResponse]
