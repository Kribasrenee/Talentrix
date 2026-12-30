import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, RefreshCw, X } from 'lucide-react';
import { summarizeInterviews } from './interviewConstants.js';
import useInterviews from './useInterviews.js';
import useModalFocusTrap from './useModalFocusTrap.js';
import CandidateInterviewList from './CandidateInterviewList.jsx';
import InterviewFilters from './InterviewFilters.jsx';
import InterviewSummary from './InterviewSummary.jsx';
import AssignInterviewerModal from './AssignInterviewerModal.jsx';
import UpdateInterviewModal from './UpdateInterviewModal.jsx';
import './interviewProgress.css';

export default function InterviewProgressModal({ job, onClose }) {
  const dialogRef = useRef(null);
  const [stage, setStage] = useState('');
  const [status, setStatus] = useState('');
  const [interviewer, setInterviewer] = useState('');
  const [search, setSearch] = useState('');
  const [editingInterview, setEditingInterview] = useState(null);
  const [assigningCandidate, setAssigningCandidate] = useState(null);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const {
    candidates,
    interviewers,
    loading,
    error,
    refresh,
    update,
    assign
  } = useInterviews(job.id);
  const summary = useMemo(() => summarizeInterviews(candidates), [candidates]);

  useModalFocusTrap(dialogRef, onClose, !editingInterview && !assigningCandidate);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  async function saveInterview(id, changes) {
    await update(id, changes);
    window.clearTimeout(toastTimer.current);
    setToast('Interview updated successfully.');
    toastTimer.current = window.setTimeout(() => setToast(''), 3200);
  }

  async function saveAssignment(candidateId, interviewerId) {
    await assign(candidateId, interviewerId);
    window.clearTimeout(toastTimer.current);
    setToast('Interviewer assignment saved.');
    toastTimer.current = window.setTimeout(() => setToast(''), 3200);
  }

  return (
    <div
      className="ip-overlay"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="ip-modal ip-progress-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ip-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <header className="ip-modal-header">
          <div>
            <span className="ip-eyebrow">INTERVIEW PROGRESS</span>
            <h2 id="ip-title">{job.title}</h2>
            <p>Track candidates through each recruitment stage.</p>
          </div>
          <button type="button" className="ip-icon-button" onClick={onClose} aria-label="Close interview progress">
            <X size={19} />
          </button>
        </header>

        <div className="ip-modal-body">
          <InterviewSummary summary={summary} />

          <section className="ip-tracker-section" aria-labelledby="ip-tracker-title">
            <div className="ip-tracker-heading">
              <div>
                <h3 id="ip-tracker-title">Candidate Interview Tracker</h3>
                <p>View the latest interview and expand each candidate’s earlier rounds.</p>
              </div>
              <span className="ip-result-count">{summary.totalCandidates} candidates</span>
            </div>

            <InterviewFilters
              stage={stage}
              status={status}
              interviewer={interviewer}
              interviewers={interviewers}
              search={search}
              onStageChange={setStage}
              onStatusChange={setStatus}
              onInterviewerChange={setInterviewer}
              onSearchChange={setSearch}
            />

            {error ? (
              <div className="ip-error-state" role="alert">
                <AlertCircle size={20} aria-hidden="true" />
                <div>
                  <strong>Interview progress could not be loaded.</strong>
                  <p>{error}</p>
                  <button type="button" className="ip-button-secondary" onClick={refresh}>
                    <RefreshCw size={14} aria-hidden="true" />
                    Retry
                  </button>
                </div>
              </div>
            ) : (
              <CandidateInterviewList
                candidates={candidates}
                stage={stage}
                status={status}
                interviewer={interviewer}
                search={search}
                loading={loading}
                onEdit={(candidate, round) => setEditingInterview({ candidate, round })}
                onAssign={setAssigningCandidate}
              />
            )}
          </section>
        </div>

        <footer className="ip-modal-footer ip-progress-footer">
          <button type="button" className="ip-button-secondary" onClick={onClose}>Close</button>
        </footer>

        {toast && <div className="ip-toast" role="status" aria-live="polite">{toast}</div>}
      </section>

      {editingInterview && (
        <UpdateInterviewModal
          candidate={editingInterview.candidate}
          round={editingInterview.round}
          onClose={() => setEditingInterview(null)}
          onSave={saveInterview}
        />
      )}
      {assigningCandidate && (
        <AssignInterviewerModal
          candidate={assigningCandidate}
          interviewers={interviewers}
          onClose={() => setAssigningCandidate(null)}
          onSave={saveAssignment}
        />
      )}
    </div>
  );
}
