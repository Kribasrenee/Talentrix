import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Bell,
  CalendarDays,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  FileCheck2,
  RefreshCw,
  Users,
  Video,
} from 'lucide-react';

import { interviewerApi } from './interviewerApi.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function dateKeyFromISO(value) {
  if (!value) return '';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return '';
  const year = dt.getFullYear();
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateTime(value) {
  if (!value) return 'Schedule TBD';
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return 'Schedule TBD';
  return dt.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function buildCalendarDays(monthDate) {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const startDate = new Date(year, month, 1 - startOffset);

  const days = [];
  for (let i = 0; i < 42; i += 1) {
    const dayDate = new Date(startDate);
    dayDate.setDate(startDate.getDate() + i);
    const key = `${dayDate.getFullYear()}-${String(dayDate.getMonth() + 1).padStart(2, '0')}-${String(
      dayDate.getDate()
    ).padStart(2, '0')}`;
    days.push({
      date: dayDate,
      key,
      inCurrentMonth: dayDate.getMonth() === month,
    });
  }
  return days;
}

export default function InterviewerDashboard() {
  const outletContext = useOutletContext() || {};
  const setUnreadCount = outletContext.setUnreadCount;

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayKey = dateKeyFromISO(new Date().toISOString());
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const refreshSummary = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await interviewerApi('/interviewer/dashboard/summary');
      setSummary(data);
      if (setUnreadCount) {
        setUnreadCount(data?.counts?.unread_notifications || 0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load dashboard summary.');
    } finally {
      setLoading(false);
    }
  }, [setUnreadCount]);

  useEffect(() => {
    let active = true;
    interviewerApi('/interviewer/dashboard/summary')
      .then((data) => {
        if (!active) return;
        setSummary(data);
        setError('');
        if (setUnreadCount) {
          setUnreadCount(data?.counts?.unread_notifications || 0);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load dashboard summary.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [setUnreadCount]);

  const calendarMap = useMemo(() => {
    const map = {};
    const items = summary?.calendar_interviews || [];
    items.forEach((item) => {
      const key = dateKeyFromISO(item.scheduled_at);
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(item);
    });
    return map;
  }, [summary]);

  const calendarDays = useMemo(() => buildCalendarDays(calendarMonth), [calendarMonth]);
  const selectedDayInterviews = calendarMap[selectedDateKey] || [];

  const handleMarkRead = async (notificationId) => {
    try {
      await interviewerApi(`/interviewer/notifications/${notificationId}/read`, {
        method: 'PATCH',
      });
      await refreshSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update notification.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await interviewerApi('/interviewer/notifications/read-all', {
        method: 'PATCH',
      });
      await refreshSummary();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark notifications as read.');
    }
  };

  const counts = summary?.counts || {
    assigned_candidates: 0,
    upcoming_interviews_count: 0,
    completed_or_past_count: 0,
    unread_notifications: 0,
  };

  const assignedCandidates = summary?.assigned_candidates || [];
  const upcomingInterviews = summary?.upcoming_interviews || [];
  const notifications = summary?.notifications || [];

  return (
    <div>
      <div className="iv-page-header">
        <div>
          <span className="iv-topbar-eyebrow">OVERVIEW</span>
          <h1>Welcome, {outletContext?.profile?.full_name || 'Interviewer'}</h1>
          <p>Review assigned candidates, upcoming schedules, calendar events, and HR updates.</p>
        </div>

        <button type="button" className="iv-btn-secondary" onClick={refreshSummary} disabled={loading}>
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {error && <div className="iv-alert iv-alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="iv-kpi-grid">
        <div className="iv-kpi-card">
          <div>
            <span className="iv-kpi-label">Assigned Candidates</span>
            <div className="iv-kpi-value">{counts.assigned_candidates}</div>
            <span className="iv-kpi-sub">Active interview assignments</span>
          </div>
          <span className="iv-kpi-icon"><Users size={20} /></span>
        </div>

        <div className="iv-kpi-card">
          <div>
            <span className="iv-kpi-label">Upcoming Interviews</span>
            <div className="iv-kpi-value">{counts.upcoming_interviews_count}</div>
            <span className="iv-kpi-sub">Scheduled sessions ahead</span>
          </div>
          <span className="iv-kpi-icon"><Clock3 size={20} /></span>
        </div>

        <div className="iv-kpi-card">
          <div>
            <span className="iv-kpi-label">Completed / Past</span>
            <div className="iv-kpi-value">{counts.completed_or_past_count}</div>
            <span className="iv-kpi-sub">Evaluated or past rounds</span>
          </div>
          <span className="iv-kpi-icon"><FileCheck2 size={20} /></span>
        </div>

        <div className="iv-kpi-card">
          <div>
            <span className="iv-kpi-label">Notifications</span>
            <div className="iv-kpi-value">{counts.unread_notifications}</div>
            <span className="iv-kpi-sub">Unread HR interview alerts</span>
          </div>
          <span className="iv-kpi-icon"><Bell size={20} /></span>
        </div>
      </div>

      <div className="iv-dashboard-grid">
        <div className="iv-stack">
          {/* Upcoming Interviews */}
          <section className="iv-panel">
            <div className="iv-panel-header">
              <h2><Clock3 size={18} /> Upcoming Interviews</h2>
              <Link to="/interviewer/stages" className="iv-btn-link">
                View All Stages
              </Link>
            </div>

            {loading ? (
              <div className="iv-empty">Loading upcoming interviews...</div>
            ) : upcomingInterviews.length === 0 ? (
              <div className="iv-empty">No upcoming interviews scheduled right now.</div>
            ) : (
              <div className="iv-list">
                {upcomingInterviews.map((item) => (
                  <article key={item.interview_id} className="iv-item-card">
                    <div>
                      <div className="iv-item-title">
                        {item.candidate_name} · {item.round_name}
                      </div>
                      <div className="iv-item-sub">
                        <span>{item.job_title} ({item.job_department})</span>
                        <span>{formatDateTime(item.scheduled_at)}</span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className={`iv-badge iv-badge-${item.status}`}>
                        {item.status}
                      </span>
                      {item.meeting_link && (
                        <a
                          href={item.meeting_link}
                          target="_blank"
                          rel="noreferrer"
                          className="iv-btn-secondary"
                        >
                          <Video size={14} />
                          Join
                        </a>
                      )}
                      <Link
                        to={`/interviewer/candidates?applicationId=${item.application_id}`}
                        className="iv-btn-primary"
                      >
                        Profile
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Assigned Candidates */}
          <section className="iv-panel">
            <div className="iv-panel-header">
              <h2><Users size={18} /> Assigned Candidates</h2>
              <Link to="/interviewer/candidates" className="iv-btn-link">
                Open Candidate Workspace
              </Link>
            </div>

            {loading ? (
              <div className="iv-empty">Loading assigned candidates...</div>
            ) : assignedCandidates.length === 0 ? (
              <div className="iv-empty">
                No candidates have been assigned to you yet. When HR assigns an interview, candidates will appear here.
              </div>
            ) : (
              <div className="iv-list">
                {assignedCandidates.map((candidate) => (
                  <article key={candidate.application_id} className="iv-item-card">
                    <div>
                      <div className="iv-item-title">{candidate.candidate_name}</div>
                      <div className="iv-item-sub">
                        <span>{candidate.job_title}</span>
                        <span>{candidate.candidate_email}</span>
                        {candidate.experience_years != null && (
                          <span>{candidate.experience_years} yrs exp</span>
                        )}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="iv-badge">{candidate.current_stage}</span>
                      <Link
                        to={`/interviewer/candidates?applicationId=${candidate.application_id}`}
                        className="iv-btn-secondary"
                      >
                        Profile & Resume
                        <ExternalLink size={13} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="iv-stack">
          {/* Interactive Calendar */}
          <section className="iv-panel">
            <div className="iv-panel-header">
              <h2><CalendarDays size={18} /> Interview Calendar</h2>
              <div className="iv-calendar-nav">
                <button
                  type="button"
                  className="iv-icon-btn"
                  aria-label="Previous month"
                  onClick={() =>
                    setCalendarMonth(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                    )
                  }
                >
                  <ChevronLeft size={16} />
                </button>
                <strong style={{ minWidth: 115, textAlign: 'center', fontSize: 13.5 }}>
                  {calendarMonth.toLocaleDateString('en-US', {
                    month: 'long',
                    year: 'numeric',
                  })}
                </strong>
                <button
                  type="button"
                  className="iv-icon-btn"
                  aria-label="Next month"
                  onClick={() =>
                    setCalendarMonth(
                      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                    )
                  }
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="iv-calendar-weekdays">
              {WEEKDAYS.map((day) => (
                <span key={day}>{day}</span>
              ))}
            </div>

            <div className="iv-calendar-grid">
              {calendarDays.map((day) => {
                const events = calendarMap[day.key] || [];
                const isToday = day.key === todayKey;
                const isSelected = day.key === selectedDateKey;
                return (
                  <button
                    key={day.key}
                    type="button"
                    onClick={() => setSelectedDateKey(day.key)}
                    className={[
                      'iv-calendar-day',
                      !day.inCurrentMonth ? 'is-outside' : '',
                      isToday ? 'is-today' : '',
                      isSelected ? 'is-selected' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    title={events.length ? `${events.length} interview(s)` : undefined}
                  >
                    <span>{day.date.getDate()}</span>
                    {events.length > 0 && <span className="iv-calendar-dot" />}
                  </button>
                );
              })}
            </div>

            <div className="iv-calendar-day-list">
              <strong style={{ display: 'block', marginBottom: 8, fontSize: 13 }}>
                Interviews on {selectedDateKey}
              </strong>
              {selectedDayInterviews.length === 0 ? (
                <p style={{ margin: 0, color: 'var(--theme-muted)', fontSize: 12.5 }}>
                  No interviews scheduled on this date.
                </p>
              ) : (
                <div className="iv-list">
                  {selectedDayInterviews.map((item) => (
                    <div key={item.interview_id} className="iv-item-card" style={{ padding: '10px 12px' }}>
                      <div>
                        <div className="iv-item-title" style={{ fontSize: 13 }}>
                          {item.candidate_name} — {item.round_name}
                        </div>
                        <div className="iv-item-sub">
                          <span>{item.job_title}</span>
                          <span>{formatDateTime(item.scheduled_at)}</span>
                        </div>
                      </div>
                      <span className={`iv-badge iv-badge-${item.status}`}>{item.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Notifications */}
          <section className="iv-panel" id="notifications">
            <div className="iv-panel-header">
              <h2><Bell size={18} /> Notifications</h2>
              {counts.unread_notifications > 0 && (
                <button type="button" className="iv-btn-link" onClick={handleMarkAllRead}>
                  <CheckCheck size={15} />
                  Mark all read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="iv-empty">
                No notifications yet. Alerts appear here when HR assigns, reschedules, or cancels an interview.
              </div>
            ) : (
              <div className="iv-list">
                {notifications.map((notif) => (
                  <article
                    key={notif.id}
                    className={`iv-notif-item ${!notif.is_read ? 'is-unread' : ''}`}
                  >
                    <div>
                      <h4>{notif.title}</h4>
                      <p>{notif.message}</p>
                      <small style={{ color: 'var(--theme-muted)', fontSize: 11 }}>
                        {formatDateTime(notif.created_at)}
                      </small>
                    </div>
                    {!notif.is_read && (
                      <button
                        type="button"
                        className="iv-btn-secondary"
                        onClick={() => handleMarkRead(notif.id)}
                      >
                        Mark read
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
