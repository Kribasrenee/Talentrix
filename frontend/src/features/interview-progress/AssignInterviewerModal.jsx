import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import useModalFocusTrap from './useModalFocusTrap.js';

export default function AssignInterviewerModal({
  candidate,
  interviewers,
  onClose,
  onSave
}) {
  const dialogRef = useRef(null);
  const [interviewerId, setInterviewerId] = useState(candidate.assignedInterviewerId || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useModalFocusTrap(dialogRef, onClose);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSave(candidate.candidateId, interviewerId || null);
      setSaving(false);
      onClose();
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to save interviewer assignment.');
      setSaving(false);
    }
  }

  return (
    <div
      className="ip-overlay ip-update-overlay"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="ip-modal ip-assignment-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ip-assignment-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <header className="ip-modal-header">
          <div>
            <span className="ip-eyebrow">CANDIDATE ASSIGNMENT</span>
            <h2 id="ip-assignment-title">Assign Interviewer</h2>
            <p>{candidate.candidateName}</p>
          </div>
          <button type="button" className="ip-icon-button" onClick={onClose} aria-label="Close interviewer assignment">
            <X size={19} />
          </button>
        </header>

        <form className="ip-assign-form" onSubmit={submit}>
          <div className="ip-form-grid">
            <div className="ip-form-field ip-form-field-full">
              <label htmlFor="ip-assigned-interviewer">Interviewer</label>
              <select
                id="ip-assigned-interviewer"
                value={interviewerId}
                onChange={event => setInterviewerId(event.target.value)}
              >
                <option value="">Unassigned</option>
                {interviewers.map(interviewer => (
                  <option key={interviewer.id} value={interviewer.id}>{interviewer.name}</option>
                ))}
              </select>
            </div>
          </div>

          {error && <p className="ip-form-error" role="alert">{error}</p>}

          <footer className="ip-modal-footer">
            <button type="button" className="ip-button-secondary" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="ip-button-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Assignment'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
