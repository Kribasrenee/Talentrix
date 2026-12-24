
from sqlalchemy import (
    Column,
    Integer,
    String,
    DateTime,
    Date,
    Text,
    ForeignKey,
    JSON,
    Float
)
from sqlalchemy.sql import func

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
