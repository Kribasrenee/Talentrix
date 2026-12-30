
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Date,
    Text,
    ForeignKey,
    JSON,
    Float,
    Boolean
)
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship

from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)

    # Account information
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)

    role = Column(String(20), nullable=False, default="candidate")
    phone = Column(String(20), nullable=True)

    # Interviewer professional profile
    expertise = Column(Text, nullable=True)
    experience = Column(String(100), nullable=True)
    department = Column(String(100), nullable=True)
    location = Column(String(150), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)

    # Basic job information
    title = Column(String(150), nullable=False)
    department = Column(String(100), nullable=False)
    location = Column(String(150), nullable=False)

    employment_type = Column(String(50), nullable=False)
    work_mode = Column(String(50), nullable=False, default="On-site")

    experience = Column(String(100), nullable=False)
    salary = Column(String(100), nullable=True)

    vacancies = Column(Integer, nullable=False, default=1)

    # Job description
    description = Column(Text, nullable=False)
    responsibilities = Column(Text, nullable=True)
    qualifications = Column(Text, nullable=True)

    # JD document details
    jd_file_path = Column(String(500), nullable=True)
    jd_file_name = Column(String(255), nullable=True)
    jd_file_type = Column(String(100), nullable=True)
    jd_text = Column(Text, nullable=True)

    # Skills stored as a JSON list
    skills = Column(JSON, nullable=False, default=list)

    # ==========================================
    # JOB ELIGIBILITY CRITERIA
    # ==========================================

    candidate_type = Column(
        String(20),
        nullable=False,
        default="both"
    )

    # Fresher eligibility
    tenth_min_percentage = Column(Float, nullable=True)
    twelfth_min_percentage = Column(Float, nullable=True)

    ug_min_percentage = Column(Float, nullable=True)
    ug_min_cgpa = Column(Float, nullable=True)

    pg_min_percentage = Column(Float, nullable=True)
    pg_min_cgpa = Column(Float, nullable=True)

    max_active_backlogs = Column(Integer, nullable=True)
    max_history_backlogs = Column(Integer, nullable=True)

    eligible_graduation_years = Column(JSON, nullable=False, default=list)
    eligible_degrees = Column(JSON, nullable=False, default=list)

    # Experienced candidate eligibility
    min_relevant_experience = Column(Float, nullable=True)
    required_education = Column(Text, nullable=True)
    other_eligibility = Column(Text, nullable=True)

    # Important dates
    application_deadline = Column(Date, nullable=True)
    recruitment_deadline = Column(Date, nullable=True)

    # Job lifecycle
    publication_status = Column(
        String(20),
        nullable=False,
        default="draft"
    )

    application_status = Column(
        String(20),
        nullable=False,
        default="open"
    )

    recruitment_status = Column(
        String(20),
        nullable=False,
        default="in_progress"
    )

    # HR who created the job
    created_by = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    published_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )


class InterviewerProfile(Base):
    __tablename__ = "interviewer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=True
    )
    full_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    phone = Column(String(30), nullable=True)
    department = Column(String(100), nullable=False, default="General")
    expertise = Column(String(255), nullable=False, default="General")
    experience_years = Column(Integer, nullable=False, default=0)
    availability = Column(String(255), nullable=True, default="Available")
    is_active = Column(Boolean, nullable=False, default=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    user = relationship("User", foreign_keys=[user_id])
    interviews = relationship("Interview", back_populates="interviewer")


class CandidateProfile(Base):
    __tablename__ = "candidate_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )
    phone = Column(String(30), nullable=True)
    location = Column(String(120), nullable=True)
    headline = Column(String(150), nullable=True)
    experience_years = Column(Integer, nullable=False, default=0)
    skills = Column(Text, nullable=True)
    education = Column(String(255), nullable=True)
    portfolio_url = Column(String(500), nullable=True)
    resume_filename = Column(String(255), nullable=True)
    resume_url = Column(String(500), nullable=True)
    resume_text = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    user = relationship("User", foreign_keys=[user_id])


class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(Integer, ForeignKey("jobs.id"), nullable=False, index=True)
    candidate_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    candidate_name = Column(String(100), nullable=False)
    candidate_email = Column(String(255), nullable=False)
    resume_url = Column(String(500), nullable=True)
    resume_text = Column(Text, nullable=True)
    ai_score = Column(Integer, nullable=True)
    ai_summary = Column(Text, nullable=True)
    ai_screened_at = Column(DateTime(timezone=True), nullable=True)
    stage = Column(String(30), nullable=False, default="Application Review")
    shortlist_status = Column(String(20), nullable=False, default="pending")
    final_decision = Column(String(20), nullable=False, default="pending")

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    job = relationship("Job", foreign_keys=[job_id])
    candidate = relationship("User", foreign_keys=[candidate_id])
    interviews = relationship("Interview", back_populates="application")


class Interview(Base):
    __tablename__ = "interviews"

    id = Column(Integer, primary_key=True, index=True)
    application_id = Column(
        Integer,
        ForeignKey("applications.id"),
        nullable=False,
        index=True
    )
    interviewer_id = Column(
        Integer,
        ForeignKey("interviewer_profiles.id"),
        nullable=True,
        index=True
    )
    round_name = Column(String(80), nullable=False, default="Application Review")
    scheduled_at = Column(DateTime(timezone=True), nullable=False)
    meeting_link = Column(String(500), nullable=True)
    status = Column(String(20), nullable=False, default="scheduled")
    feedback = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
    updated_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now()
    )

    application = relationship("Application", back_populates="interviews")
    interviewer = relationship("InterviewerProfile", back_populates="interviews")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True, index=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String(40), nullable=False, default="interview")
    is_read = Column(Boolean, nullable=False, default=False)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )

    user = relationship("User", foreign_keys=[user_id])
