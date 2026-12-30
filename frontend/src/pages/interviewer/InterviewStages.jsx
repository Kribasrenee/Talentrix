import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarClock,
  ClipboardList,
  ExternalLink,
  MessageSquarePlus,
  Search,
  Video,
  X,
} from 'lucide-react';

import { interviewerApi } from './interviewerApi.js';

const CORE_STAGES = [
  'Application Review',
  'HR Round',
  'Technical Round',
  'Final Round',
];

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

export default function InterviewStages() {
  const [items, setItems] = useState([]);
  const [activeStage, setActiveStage] = useState('All');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quick feedback modal
  const [editingItem, setEditingItem] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [roundStatus, setRoundStatus] = useState('completed');
  const [saving, setSaving] = useState(false);

  const refreshStages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await interviewerApi('/interviewer/stages');
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load interview stages.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    interviewerApi('/interviewer/stages')
      .then((data) => {
        if (!active) return;
        setItems(Array.isArray(data) ? data : []);
        setError('');
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load interview stages.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stageCounts = useMemo(() => {
    const counts = { All: items.length };
    CORE_STAGES.forEach((stage) => {
      counts[stage] = items.filter((item) => item.round_name === stage).length;
    });
    return counts;
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStage = activeStage === 'All' || item.round_name === activeStage;
      const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
      const matchesQuery =
        !q ||
        item.candidate_name.toLowerCase().includes(q) ||
        item.candidate_email.toLowerCase().includes(q) ||
        item.job_title.toLowerCase().includes(q) ||
        item.round_name.toLowerCase().includes(q);
      return matchesStage && matchesStatus && matchesQuery;
    });
  }, [items, activeStage, statusFilter, search]);

  const openFeedbackModal = (item) => {
    setEditingItem(item);
    setFeedbackText(item.feedback || '');
    setRoundStatus(item.status === 'cancelled' ? 'cancelled' : 'completed');
  };

  const handleSaveFeedback = async (event) => {
    event.preventDefault();
    if (!editingItem) return;
    setSaving(true);
    setError('');
    try {
      await interviewerApi(`/interviewer/interviews/${editingItem.interview_id}/feedback`, {
        method: 'PATCH',
        body: JSON.stringify({
          feedback: feedbackText.trim(),
          status: roundStatus,
        }),
      });
      setEditingItem(null);
      await refreshStages();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save interview feedback.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="iv-page-header">
        <div>
          <span className="iv-topbar-eyebrow">STAGE PIPELINE</span>
          <h1>Interview Stages</h1>
          <p>
            Track assigned candidates across Application Review, HR Round, Technical Round, and Final Round.
          </p>
        </div>
      </div>

      {/* 4 Core Stages + All */}
      <div className="iv-stage-tabs">
        {['All', ...CORE_STAGES].map((stage) => (
          <button
            key={stage}
            type="button"
            className={`iv-stage-tab ${activeStage === stage ? 'is-active' : ''}`}
            onClick={() => setActiveStage(stage)}
          >
            <div>
              <span style={{ display: 'block', fontSize: 11.5, color: 'var(--theme-muted)' }}>
                {stage === 'All' ? 'ALL ROUNDS' : 'STAGE'}
              </span>
              <span style={{ fontWeight: 700, fontSize: 14 }}>
                {stage === 'All' ? 'All Stages' : stage}
              </span>
            </div>
            <strong>{stageCounts[stage] ?? 0}</strong>
          </button>
        ))}
      </div>

      <div className="iv-toolbar">
        <label className="iv-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search candidate, job title, or round..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <select
          className="iv-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by schedule status"
        >
          <option value="all">All Statuses</option>
          <option value="scheduled">Scheduled</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && <div className="iv-alert iv-alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      {loading ? (
        <div className="iv-empty">Loading interview stages...</div>
      ) : filteredItems.length === 0 ? (
        <div className="iv-empty">
          No interviews found for the selected stage or filter.
        </div>
      ) : (
        <div className="iv-stages-grid">
          {filteredItems.map((item) => (
            <article key={item.interview_id} className="iv-panel" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                <div>
                  <span className="iv-topbar-eyebrow">{item.round_name.toUpperCase()}</span>
                  <h3 style={{ margin: '3px 0 2px', fontSize: 17 }}>{item.candidate_name}</h3>
                  <span style={{ fontSize: 12.5, color: 'var(--theme-muted)' }}>
                    {item.job_title} · {item.job_department}
                  </span>
                </div>
                <span className={`iv-badge iv-badge-${item.status}`}>{item.status}</span>
              </div>

              <div className="iv-detail-box" style={{ padding: '10px 12px' }}>
                <span><CalendarClock size={12} style={{ verticalAlign: 'middle' }} /> Schedule</span>
                <strong style={{ fontSize: 13 }}>{formatDateTime(item.scheduled_at)}</strong>
              </div>

              {item.feedback && (
                <div className="iv-detail-box" style={{ padding: '10px 12px' }}>
                  <span>Submitted Feedback</span>
                  <p style={{ margin: 0, fontSize: 12.5 }}>{item.feedback}</p>
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto', paddingTop: 6 }}>
                <Link
                  to={`/interviewer/candidates?applicationId=${item.application_id}`}
                  className="iv-btn-secondary"
                >
                  Profile & Resume
                  <ExternalLink size={13} />
                </Link>

                {item.meeting_link && (
                  <a
                    href={item.meeting_link}
                    target="_blank"
                    rel="noreferrer"
                    className="iv-btn-secondary"
                  >
                    <Video size={13} />
                    Meeting
                  </a>
                )}

                <button
                  type="button"
                  className="iv-btn-primary"
                  onClick={() => openFeedbackModal(item)}
                >
                  <MessageSquarePlus size={14} />
                  {item.feedback ? 'Update Feedback' : 'Add Feedback'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {editingItem && (
        <div
          className="iv-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setEditingItem(null);
          }}
        >
          <section className="iv-modal" role="dialog" aria-modal="true" aria-label="Submit Interview Feedback">
            <header className="iv-modal-header">
              <div>
                <span className="iv-topbar-eyebrow">{editingItem.round_name.toUpperCase()}</span>
                <h2>{editingItem.candidate_name} — Feedback</h2>
              </div>
              <button
                type="button"
                className="iv-icon-btn"
                onClick={() => setEditingItem(null)}
                aria-label="Close feedback modal"
              >
                <X size={18} />
              </button>
            </header>

            <form className="iv-feedback-form" onSubmit={handleSaveFeedback}>
              <div className="iv-form-grid">
                <label className="iv-field iv-field-full">
                  <span>Interview Status</span>
                  <select value={roundStatus} onChange={(e) => setRoundStatus(e.target.value)}>
                    <option value="completed">Completed</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </label>

                <label className="iv-field iv-field-full">
                  <span>Feedback Notes</span>
                  <textarea
                    rows={4}
                    placeholder="Enter evaluation notes and hiring recommendation..."
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    required
                  />
                </label>
              </div>

              <footer className="iv-modal-footer">
                <button
                  type="button"
                  className="iv-btn-secondary"
                  onClick={() => setEditingItem(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="iv-btn-primary" disabled={saving}>
                  <ClipboardList size={15} />
                  {saving ? 'Saving...' : 'Save Feedback'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
