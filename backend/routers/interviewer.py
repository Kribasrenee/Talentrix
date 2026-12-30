import json
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session, joinedload

from database import get_db
from dependencies import require_interviewer
from models import (
    Application,
    CandidateProfile,
    Interview,
    InterviewerProfile,
    Notification,
    User,
)
from schemas import (
    AssignedCandidateResponse,
    InterviewFeedbackRequest,
    InterviewRoundSummary,
    InterviewerDashboardCounts,
    InterviewerDashboardSummaryResponse,
    NotificationResponse,
    StageInterviewItem,
)

router = APIRouter(prefix="/interviewer", tags=["Interviewer"])


def _parse_experience_years(raw_value: Optional[str]) -> int:
    if not raw_value:
        return 0
    digits = "".join(ch if ch.isdigit() else " " for ch in str(raw_value)).split()
    if not digits:
        return 0
    try:
        return int(digits[0])
    except ValueError:
        return 0


def _parse_skills(raw_skills: Optional[str]) -> list[str]:
    if not raw_skills:
        return []
    if isinstance(raw_skills, list):
        return [str(item).strip() for item in raw_skills if str(item).strip()]
    text = str(raw_skills).strip()
    if not text:
        return []
    if text.startswith("["):
        try:
            parsed = json.loads(text)
            if isinstance(parsed, list):
                return [str(item).strip() for item in parsed if str(item).strip()]
        except ValueError:
            pass
    return [part.strip() for part in text.split(",") if part.strip()]


def resolve_interviewer_profile(db: Session, current_user: User) -> InterviewerProfile:
    """Find or create/link the InterviewerProfile matching the signed-in interviewer."""
    email_lower = current_user.email.strip().lower()
    profile = (
        db.query(InterviewerProfile)
        .filter(
            or_(
                InterviewerProfile.user_id == current_user.id,
                func.lower(InterviewerProfile.email) == email_lower,
            )
        )
        .first()
    )

    if profile:
        changed = False
        if profile.user_id is None:
            profile.user_id = current_user.id
            changed = True
        if not profile.phone and current_user.phone:
            profile.phone = current_user.phone
            changed = True
        if changed:
            db.commit()
            db.refresh(profile)
        return profile

    profile = InterviewerProfile(
        user_id=current_user.id,
        full_name=current_user.full_name,
        email=email_lower,
        phone=current_user.phone,
        department=current_user.department or "General",
        expertise=current_user.expertise or "General",
        experience_years=_parse_experience_years(current_user.experience),
        availability="Available",
        is_active=True,
    )
    db.add(profile)
    db.commit()
    db.refresh(profile)
    return profile


def _as_utc(dt: Optional[datetime]) -> Optional[datetime]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _round_to_summary(interview: Interview) -> InterviewRoundSummary:
    return InterviewRoundSummary(
        id=interview.id,
        application_id=interview.application_id,
        interviewer_id=interview.interviewer_id,
        interviewer_name=interview.interviewer.full_name if interview.interviewer else None,
        round_name=interview.round_name,
        scheduled_at=interview.scheduled_at,
        meeting_link=interview.meeting_link,
        status=interview.status,
        feedback=interview.feedback,
        created_at=interview.created_at,
        updated_at=interview.updated_at,
    )


def _build_candidate_response(
    application: Application,
    candidate_profile: Optional[CandidateProfile],
    interviewer_profile_id: int,
) -> AssignedCandidateResponse:
    user = application.candidate
    job = application.job
    candidate_name = user.full_name if user else application.candidate_name
    candidate_email = user.email if user else application.candidate_email
    rounds = [
        _round_to_summary(item)
        for item in sorted(
            application.interviews,
            key=lambda row: row.scheduled_at or row.created_at or datetime.min.replace(tzinfo=timezone.utc),
            reverse=True,
        )
        if item.interviewer_id == interviewer_profile_id
    ]

    return AssignedCandidateResponse(
        application_id=application.id,
        candidate_id=application.candidate_id,
        candidate_name=candidate_name,
        candidate_email=candidate_email,
        phone=(candidate_profile.phone if candidate_profile and candidate_profile.phone else (user.phone if user else None)),
        location=candidate_profile.location if candidate_profile else None,
        headline=candidate_profile.headline if candidate_profile else None,
        experience_years=candidate_profile.experience_years if candidate_profile else None,
        skills=_parse_skills(candidate_profile.skills if candidate_profile else None),
        education=candidate_profile.education if candidate_profile else None,
        portfolio_url=candidate_profile.portfolio_url if candidate_profile else None,
        resume_url=application.resume_url or (candidate_profile.resume_url if candidate_profile else None),
        resume_file_name=candidate_profile.resume_filename if candidate_profile else None,
        resume_text=application.resume_text or (candidate_profile.resume_text if candidate_profile else None),
        ai_score=application.ai_score,
        ai_summary=application.ai_summary,
        job_id=job.id,
        job_title=job.title,
        job_department=job.department,
        job_location=job.location,
        current_stage=application.stage,
        application_status=application.shortlist_status,
        final_decision=application.final_decision,
        applied_at=application.created_at,
        rounds=rounds,
    )


def _to_stage_item(
    interview: Interview,
    candidate_profile: Optional[CandidateProfile],
) -> StageInterviewItem:
    application = interview.application
    candidate = application.candidate
    job = application.job
    return StageInterviewItem(
        interview_id=interview.id,
        application_id=application.id,
        candidate_id=application.candidate_id,
        candidate_name=candidate.full_name if candidate else application.candidate_name,
        candidate_email=candidate.email if candidate else application.candidate_email,
        job_id=job.id,
        job_title=job.title,
        job_department=job.department,
        current_stage=application.stage,
        round_name=interview.round_name,
        scheduled_at=interview.scheduled_at,
        meeting_link=interview.meeting_link,
        status=interview.status,
        feedback=interview.feedback,
        resume_url=application.resume_url or (candidate_profile.resume_url if candidate_profile else None),
        updated_at=interview.updated_at,
    )


def _load_interviewer_interviews(db: Session, interviewer_profile_id: int) -> list[Interview]:
    return (
        db.query(Interview)
        .options(
            joinedload(Interview.interviewer),
            joinedload(Interview.application).joinedload(Application.candidate),
            joinedload(Interview.application).joinedload(Application.job),
            joinedload(Interview.application).joinedload(Application.interviews),
        )
        .filter(Interview.interviewer_id == interviewer_profile_id)
        .order_by(Interview.scheduled_at.asc(), Interview.created_at.desc())
        .all()
    )


def _load_candidate_profiles_map(db: Session, candidate_ids: list[int]) -> dict[int, CandidateProfile]:
    valid_ids = [cid for cid in candidate_ids if cid is not None]
    if not valid_ids:
        return {}
    profiles = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.user_id.in_(valid_ids))
        .all()
    )
    return {profile.user_id: profile for profile in profiles}


@router.get("/dashboard/summary", response_model=InterviewerDashboardSummaryResponse)
def get_dashboard_summary(
    current_user: User = Depends(require_interviewer),
    db: Session = Depends(get_db),
):
    profile = resolve_interviewer_profile(db, current_user)
    interviews = _load_interviewer_interviews(db, profile.id)

    applications_by_id: dict[int, Application] = {}
    for item in interviews:
        if item.application and item.application.id not in applications_by_id:
            applications_by_id[item.application.id] = item.application

    candidate_ids = [app.candidate_id for app in applications_by_id.values() if app.candidate_id is not None]
    profiles_map = _load_candidate_profiles_map(db, candidate_ids)

    assigned_candidates = [
        _build_candidate_response(app, profiles_map.get(app.candidate_id), profile.id)
        for app in applications_by_id.values()
    ]

    now = datetime.now(timezone.utc)
    upcoming_items: list[StageInterviewItem] = []
    calendar_items: list[StageInterviewItem] = []
    completed_or_past = 0

    for interview in interviews:
        if not interview.application:
            continue
        candidate_profile = profiles_map.get(interview.application.candidate_id)
        stage_item = _to_stage_item(interview, candidate_profile)
        sched = _as_utc(interview.scheduled_at)

        if interview.status != "cancelled" and sched is not None:
            calendar_items.append(stage_item)

        if interview.status == "completed":
            completed_or_past += 1
        elif interview.status == "scheduled":
            if sched is None or sched >= now:
                upcoming_items.append(stage_item)
            else:
                completed_or_past += 1

    notifications = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .limit(25)
        .all()
    )
    unread_count = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id, Notification.is_read.is_(False))
        .count()
    )

    return InterviewerDashboardSummaryResponse(
        counts=InterviewerDashboardCounts(
            assigned_candidates=len(assigned_candidates),
            upcoming_interviews_count=len(upcoming_items),
            completed_or_past_count=completed_or_past,
            unread_notifications=unread_count,
        ),
        assigned_candidates=assigned_candidates,
        upcoming_interviews=upcoming_items,
        calendar_interviews=calendar_items,
        notifications=[NotificationResponse.model_validate(n) for n in notifications],
    )


@router.get("/candidates", response_model=list[AssignedCandidateResponse])
def get_assigned_candidates(
    search: Optional[str] = Query(default=None),
    stage: Optional[str] = Query(default=None),
    current_user: User = Depends(require_interviewer),
    db: Session = Depends(get_db),
):
    profile = resolve_interviewer_profile(db, current_user)
    interviews = _load_interviewer_interviews(db, profile.id)

    applications_by_id: dict[int, Application] = {}
    for item in interviews:
        if item.application and item.application.id not in applications_by_id:
            applications_by_id[item.application.id] = item.application

    candidate_ids = [app.candidate_id for app in applications_by_id.values() if app.candidate_id is not None]
    profiles_map = _load_candidate_profiles_map(db, candidate_ids)

    results = [
        _build_candidate_response(app, profiles_map.get(app.candidate_id), profile.id)
        for app in applications_by_id.values()
    ]

    if stage and stage.lower() != "all":
        results = [item for item in results if item.current_stage.lower() == stage.lower()]

    if search and search.strip():
        needle = search.strip().lower()
        results = [
            item
            for item in results
            if needle in item.candidate_name.lower()
            or needle in item.candidate_email.lower()
            or needle in item.job_title.lower()
            or any(needle in skill.lower() for skill in item.skills)
        ]

    return results


@router.get("/candidates/{application_id}", response_model=AssignedCandidateResponse)
def get_assigned_candidate_detail(
    application_id: int,
    current_user: User = Depends(require_interviewer),
    db: Session = Depends(get_db),
):
    profile = resolve_interviewer_profile(db, current_user)
    assigned_interview = (
        db.query(Interview)
        .filter(
            Interview.application_id == application_id,
            Interview.interviewer_id == profile.id,
        )
        .first()
    )
    if not assigned_interview:
        raise HTTPException(
            status_code=404,
            detail="Assigned candidate application not found",
        )

    application = (
        db.query(Application)
        .options(
            joinedload(Application.candidate),
            joinedload(Application.job),
            joinedload(Application.interviews).joinedload(Interview.interviewer),
        )
        .filter(Application.id == application_id)
        .first()
    )
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")

    candidate_profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.user_id == application.candidate_id)
        .first()
        if application.candidate_id
        else None
    )
    return _build_candidate_response(application, candidate_profile, profile.id)


@router.get("/stages", response_model=list[StageInterviewItem])
def get_interviewer_stages(
    stage: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    current_user: User = Depends(require_interviewer),
    db: Session = Depends(get_db),
):
    profile = resolve_interviewer_profile(db, current_user)
    interviews = _load_interviewer_interviews(db, profile.id)
    candidate_ids = [item.application.candidate_id for item in interviews if item.application and item.application.candidate_id]
    profiles_map = _load_candidate_profiles_map(db, candidate_ids)

    items = [
        _to_stage_item(interview, profiles_map.get(interview.application.candidate_id))
        for interview in interviews
        if interview.application
    ]

    if stage and stage.lower() != "all":
        items = [item for item in items if item.round_name.lower() == stage.lower()]

    if status and status.lower() != "all":
        items = [item for item in items if item.status.lower() == status.lower()]

    if search and search.strip():
        needle = search.strip().lower()
        items = [
            item
            for item in items
            if needle in item.candidate_name.lower()
            or needle in item.candidate_email.lower()
            or needle in item.job_title.lower()
            or needle in item.round_name.lower()
        ]

    return items


@router.patch("/interviews/{interview_id}/feedback", response_model=StageInterviewItem)
def submit_interview_feedback(
    interview_id: int,
    payload: InterviewFeedbackRequest,
    current_user: User = Depends(require_interviewer),
    db: Session = Depends(get_db),
):
    profile = resolve_interviewer_profile(db, current_user)
    interview = (
        db.query(Interview)
        .options(
            joinedload(Interview.application).joinedload(Application.candidate),
            joinedload(Interview.application).joinedload(Application.job),
        )
        .filter(
            Interview.id == interview_id,
            Interview.interviewer_id == profile.id,
        )
        .first()
    )
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    interview.feedback = payload.feedback.strip()
    if payload.status is not None:
        interview.status = payload.status
    elif interview.status == "scheduled":
        interview.status = "completed"
    if payload.round_name is not None:
        interview.round_name = payload.round_name
        interview.application.stage = payload.round_name

    # Notify the HR owner of the job that interview feedback was submitted.
    hr_user_id = interview.application.job.created_by if interview.application and interview.application.job else None
    if hr_user_id:
        candidate_name = (
            interview.application.candidate.full_name
            if interview.application.candidate
            else interview.application.candidate_name
        )
        job_title = interview.application.job.title
        db.add(
            Notification(
                user_id=hr_user_id,
                title="Interview Feedback Submitted",
                message=(
                    f"{current_user.full_name} submitted feedback for {candidate_name} "
                    f"({interview.round_name} — {job_title})."
                ),
                type="feedback",
            )
        )

    db.commit()
    db.refresh(interview)

    candidate_profile = (
        db.query(CandidateProfile)
        .filter(CandidateProfile.user_id == interview.application.candidate_id)
        .first()
        if interview.application.candidate_id
        else None
    )
    return _to_stage_item(interview, candidate_profile)


@router.get("/notifications", response_model=list[NotificationResponse])
def get_interviewer_notifications(
    current_user: User = Depends(require_interviewer),
    db: Session = Depends(get_db),
):
    return (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id)
        .order_by(Notification.created_at.desc())
        .all()
    )


@router.patch("/notifications/read-all")
def mark_all_notifications_read(
    current_user: User = Depends(require_interviewer),
    db: Session = Depends(get_db),
):
    updated = (
        db.query(Notification)
        .filter(Notification.user_id == current_user.id, Notification.is_read.is_(False))
        .update({"is_read": True}, synchronize_session=False)
    )
    db.commit()
    return {"updated": updated}


@router.patch("/notifications/{notification_id}/read", response_model=NotificationResponse)
def mark_notification_read(
    notification_id: int,
    current_user: User = Depends(require_interviewer),
    db: Session = Depends(get_db),
):
    notification = (
        db.query(Notification)
        .filter(
            Notification.id == notification_id,
            Notification.user_id == current_user.id,
        )
        .first()
    )
    if not notification:
        raise HTTPException(status_code=404, detail="Notification not found")

    notification.is_read = True
    db.commit()
    db.refresh(notification)
    return notification
