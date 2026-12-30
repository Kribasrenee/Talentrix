import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Download,
  ExternalLink,
  FileText,
  Mail,
  MapPin,
  MessageSquarePlus,
  Phone,
  Search,
  Sparkles,
  UserRound,
} from 'lucide-react';

import { API_BASE_URL, interviewerApi } from './interviewerApi.js';

const STAGES = [
  'All',
  'Application Review',
  'HR Round',
  'Technical Round',
  'Final Round',
];

function resolveResumeUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url)) return url;
  return `${API_BASE_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default function CandidateProfiles() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialAppId = Number(searchParams.get('applicationId') || 0);

  const [candidates, setCandidates] = useState([]);
  const [selectedId, setSelectedId] = useState(initialAppId);
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Feedback form state
  const [selectedRoundId, setSelectedRoundId] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [roundStatus, setRoundStatus] = useState('completed');
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState({ type: '', text: '' });

  const applyRoundDefaults = useCallback((candidate) => {
    const activeRound = candidate?.rounds?.[0] || null;
    if (activeRound) {
      setSelectedRoundId(String(activeRound.id));
      setFeedbackText(activeRound.feedback || '');
      setRoundStatus(activeRound.status === 'cancelled' ? 'cancelled' : 'completed');
    } else {
      setSelectedRoundId('');
      setFeedbackText('');
      setRoundStatus('completed');
    }
    setFeedbackMessage({ type: '', text: '' });
  }, []);

  const refreshCandidates = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await interviewerApi('/interviewer/candidates');
      const list = Array.isArray(data) ? data : [];
      setCandidates(list);
      if (list.length > 0) {
        const nextCandidate =
          list.find((c) => c.application_id === selectedId) || list[0];
        setSelectedId(nextCandidate.application_id);
        applyRoundDefaults(nextCandidate);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load assigned candidates.');
    } finally {
      setLoading(false);
    }
  }, [applyRoundDefaults, selectedId]);

  useEffect(() => {
    let active = true;
    interviewerApi('/interviewer/candidates')
      .then((data) => {
        if (!active) return;
        const list = Array.isArray(data) ? data : [];
        setCandidates(list);
        setError('');
        if (list.length > 0) {
          const nextCandidate =
            (initialAppId && list.find((c) => c.application_id === initialAppId)) ||
            list[0];
          setSelectedId(nextCandidate.application_id);
          applyRoundDefaults(nextCandidate);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load assigned candidates.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyRoundDefaults, initialAppId]);

  const filteredCandidates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return candidates.filter((item) => {
      const matchesStage = stageFilter === 'All' || item.current_stage === stageFilter;
      const matchesQuery =
        !q ||
        item.candidate_name.toLowerCase().includes(q) ||
        item.candidate_email.toLowerCase().includes(q) ||
        item.job_title.toLowerCase().includes(q) ||
        item.skills.some((skill) => skill.toLowerCase().includes(q));
      return matchesStage && matchesQuery;
    });
  }, [candidates, search, stageFilter]);

  const selectedCandidate = useMemo(() => {
    return (
      candidates.find((c) => c.application_id === selectedId) ||
      filteredCandidates[0] ||
      null
    );
  }, [candidates, filteredCandidates, selectedId]);

  const handleSelectCandidate = (applicationId) => {
    setSelectedId(applicationId);
    setSearchParams({ applicationId: String(applicationId) });
    const nextCandidate = candidates.find((c) => c.application_id === applicationId);
    applyRoundDefaults(nextCandidate);
  };

  const handleRoundChange = (roundId) => {
    setSelectedRoundId(roundId);
    const round = selectedCandidate?.rounds?.find((r) => String(r.id) === String(roundId));
    if (round) {
      setFeedbackText(round.feedback || '');
      setRoundStatus(round.status === 'cancelled' ? 'cancelled' : 'completed');
    }
  };

  const handleSubmitFeedback = async (event) => {
    event.preventDefault();
    if (!selectedRoundId) return;
    setSavingFeedback(true);
    setFeedbackMessage({ type: '', text: '' });

    try {
      await interviewerApi(`/interviewer/interviews/${selectedRoundId}/feedback`, {
        method: 'PATCH',
        body: JSON.stringify({
          feedback: feedbackText.trim(),
          status: roundStatus,
        }),
      });
      setFeedbackMessage({
        type: 'success',
        text: 'Interview feedback saved and HR has been notified.',
      });
      await refreshCandidates();
    } catch (err) {
      setFeedbackMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save feedback.',
      });
    } finally {
      setSavingFeedback(false);
    }
  };

  const fullResumeUrl = resolveResumeUrl(selectedCandidate?.resume_url);
  const isPdfResume = Boolean(
    fullResumeUrl &&
      (fullResumeUrl.toLowerCase().endsWith('.pdf') ||
        (selectedCandidate?.resume_file_name || '').toLowerCase().endsWith('.pdf'))
  );

  return (
    <div>
      <div className="iv-page-header">
        <div>
          <span className="iv-topbar-eyebrow">ASSIGNED CANDIDATES</span>
          <h1>Candidate Profiles & Resumes</h1>
          <p>Inspect candidate details, AI screening insights, resumes, and submit interview feedback.</p>
        </div>
      </div>

      <div className="iv-toolbar">
        <label className="iv-search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search candidate name, email, role, or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <select
          className="iv-select"
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          aria-label="Filter by interview stage"
        >
          {STAGES.map((stage) => (
            <option key={stage} value={stage}>
              {stage === 'All' ? 'All Stages' : stage}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="iv-alert iv-alert-error" style={{ marginBottom: 16 }}>{error}</div>}

      {loading ? (
        <div className="iv-empty">Loading assigned candidates...</div>
      ) : filteredCandidates.length === 0 ? (
        <div className="iv-empty">
          No assigned candidates match your current filter.
        </div>
      ) : (
        <div className="iv-split-layout">
          <aside className="iv-panel" style={{ padding: 14 }}>
            <div className="iv-panel-header" style={{ marginBottom: 12 }}>
              <h2 style={{ fontSize: 15 }}>Candidates ({filteredCandidates.length})</h2>
            </div>
            <div className="iv-list">
              {filteredCandidates.map((item) => (
                <button
                  key={item.application_id}
                  type="button"
                  onClick={() => handleSelectCandidate(item.application_id)}
                  className={`iv-candidate-row ${
                    selectedCandidate?.application_id === item.application_id ? 'is-active' : ''
                  }`}
                >
                  <strong style={{ fontSize: 14 }}>{item.candidate_name}</strong>
                  <span style={{ fontSize: 12, color: 'var(--theme-muted)' }}>
                    {item.job_title}
                  </span>
                  <span className="iv-badge" style={{ width: 'fit-content', marginTop: 4 }}>
                    {item.current_stage}
                  </span>
                </button>
              ))}
            </div>
          </aside>

          {selectedCandidate && (
            <section className="iv-stack">
              <article className="iv-panel">
                <div className="iv-panel-header">
                  <div>
                    <h2 style={{ fontSize: 21 }}>{selectedCandidate.candidate_name}</h2>
                    <div className="iv-item-sub">
                      <span>{selectedCandidate.headline || selectedCandidate.job_title}</span>
                      <span>·</span>
                      <span>Applied for: <strong>{selectedCandidate.job_title}</strong></span>
                    </div>
                  </div>
                  <span className="iv-badge">{selectedCandidate.current_stage}</span>
                </div>

                <div className="iv-detail-grid">
                  <div className="iv-detail-box">
                    <span>Email</span>
                    <strong><Mail size={13} style={{ verticalAlign: 'middle' }} /> {selectedCandidate.candidate_email}</strong>
                  </div>
                  <div className="iv-detail-box">
                    <span>Phone</span>
                    <strong><Phone size={13} style={{ verticalAlign: 'middle' }} /> {selectedCandidate.phone || 'Not provided'}</strong>
                  </div>
                  <div className="iv-detail-box">
                    <span>Location</span>
                    <strong><MapPin size={13} style={{ verticalAlign: 'middle' }} /> {selectedCandidate.location || 'Not provided'}</strong>
                  </div>
                  <div className="iv-detail-box">
                    <span>Experience</span>
                    <strong>
                      <UserRound size={13} style={{ verticalAlign: 'middle' }} />{' '}
                      {selectedCandidate.experience_years != null
                        ? `${selectedCandidate.experience_years} years`
                        : 'Not specified'}
                    </strong>
                  </div>
                </div>

                {selectedCandidate.education && (
                  <div className="iv-detail-box" style={{ marginBottom: 12 }}>
                    <span>Education</span>
                    <strong>{selectedCandidate.education}</strong>
                  </div>
                )}

                {selectedCandidate.portfolio_url && (
                  <div className="iv-detail-box" style={{ marginBottom: 12 }}>
                    <span>Portfolio / Profile Link</span>
                    <a
                      href={selectedCandidate.portfolio_url}
                      target="_blank"
                      rel="noreferrer"
                      className="iv-btn-link"
                      style={{ padding: 0 }}
                    >
                      {selectedCandidate.portfolio_url} <ExternalLink size={13} />
                    </a>
                  </div>
                )}

                <div style={{ marginTop: 12 }}>
                  <span className="iv-kpi-label" style={{ display: 'block', marginBottom: 8 }}>Skills</span>
                  {selectedCandidate.skills?.length > 0 ? (
                    <div className="iv-skills-wrap">
                      {selectedCandidate.skills.map((skill) => (
                        <span key={skill} className="iv-skill-chip">{skill}</span>
                      ))}
                    </div>
                  ) : (
                    <span style={{ color: 'var(--theme-muted)', fontSize: 13 }}>No skills listed</span>
                  )}
                </div>

                {(selectedCandidate.ai_score != null || selectedCandidate.ai_summary) && (
                  <div className="iv-detail-box" style={{ marginTop: 16 }}>
                    <span><Sparkles size={13} style={{ verticalAlign: 'middle' }} /> AI Screening Summary</span>
                    {selectedCandidate.ai_score != null && (
                      <strong style={{ display: 'block', marginBottom: 4 }}>
                        AI Score: {selectedCandidate.ai_score}%
                      </strong>
                    )}
                    {selectedCandidate.ai_summary && (
                      <p style={{ margin: 0, fontSize: 13 }}>{selectedCandidate.ai_summary}</p>
                    )}
                  </div>
                )}
              </article>

              {/* Resume Preview & Download */}
              <article className="iv-panel">
                <div className="iv-panel-header">
                  <h2><FileText size={18} /> Candidate Resume</h2>
                  {fullResumeUrl && (
                    <a
                      href={fullResumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      download={selectedCandidate.resume_file_name || true}
                      className="iv-btn-primary"
                    >
                      <Download size={15} />
                      Download Resume
                    </a>
                  )}
                </div>

                {!fullResumeUrl && !selectedCandidate.resume_text ? (
                  <div className="iv-empty">No resume uploaded for this candidate yet.</div>
                ) : (
                  <>
                    {isPdfResume && (
                      <iframe
                        title={`${selectedCandidate.candidate_name} Resume`}
                        src={fullResumeUrl}
                        className="iv-pdf-frame"
                      />
                    )}
                    {selectedCandidate.resume_text && (
                      <div style={{ marginTop: 12 }}>
                        <span className="iv-kpi-label" style={{ display: 'block', marginBottom: 6 }}>
                          Extracted Resume Text
                        </span>
                        <div className="iv-resume-preview">{selectedCandidate.resume_text}</div>
                      </div>
                    )}
                  </>
                )}
              </article>

              {/* Submit / Update Feedback */}
              <article className="iv-panel">
                <div className="iv-panel-header">
                  <h2><MessageSquarePlus size={18} /> Interview Feedback</h2>
                </div>

                {selectedCandidate.rounds?.length === 0 ? (
                  <div className="iv-empty">No interview rounds assigned for this candidate.</div>
                ) : (
                  <form className="iv-feedback-form iv-stack" style={{ gap: 14 }} onSubmit={handleSubmitFeedback}>
                    <div className="iv-form-grid">
                      <label className="iv-field">
                        <span>Interview Round</span>
                        <select
                          value={selectedRoundId}
                          onChange={(e) => handleRoundChange(e.target.value)}
                        >
                          {selectedCandidate.rounds.map((round) => (
                            <option key={round.id} value={round.id}>
                              {round.round_name} ({round.status})
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="iv-field">
                        <span>Round Status</span>
                        <select
                          value={roundStatus}
                          onChange={(e) => setRoundStatus(e.target.value)}
                        >
                          <option value="completed">Completed</option>
                          <option value="scheduled">Scheduled</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </label>

                      <label className="iv-field iv-field-full">
                        <span>Feedback Notes</span>
                        <textarea
                          rows={4}
                          placeholder="Document technical strengths, communication, problem-solving, and recommendation..."
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                          required
                        />
                      </label>
                    </div>

                    {feedbackMessage.text && (
                      <div className={`iv-alert iv-alert-${feedbackMessage.type}`}>
                        {feedbackMessage.text}
                      </div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="iv-btn-primary" disabled={savingFeedback}>
                        {savingFeedback ? 'Submitting...' : 'Save Feedback'}
                      </button>
                    </div>
                  </form>
                )}
              </article>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
