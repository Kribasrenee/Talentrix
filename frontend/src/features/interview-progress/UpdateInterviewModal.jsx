import { useRef, useState } from 'react';
import { X } from 'lucide-react';
import { INTERVIEW_STATUSES, ROUNDS, STAGES, validateInterview } from './interviewConstants.js';
import useModalFocusTrap from './useModalFocusTrap.js';

export default function UpdateInterviewModal({
  candidate,
  round,
  onClose,
  onSave
}) {
  const dialogRef = useRef(null);
  const [values, setValues] = useState({
    round: round.round,
    currentStage: candidate.currentStage,
    date: round.date || '',
    time: round.time || '',
    status: round.status,
    notes: round.notes || ''
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useModalFocusTrap(dialogRef, onClose);

  function updateField(event) {
    const { name, value } = event.target;
    setValues(previous => ({ ...previous, [name]: value }));
    setErrors(previous => ({ ...previous, [name]: '', form: '' }));
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validateInterview(values, Boolean(candidate.assignedInterviewerId));
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSaving(true);
    try {
      await onSave(round.id, values);
      setSaving(false);
      onClose();
    } catch (error) {
      setErrors(previous => ({
        ...previous,
        form: error instanceof Error ? error.message : 'Unable to save this interview.'
      }));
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
        className="ip-modal ip-update-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="ip-update-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <header className="ip-modal-header">
          <div>
            <span className="ip-eyebrow">CANDIDATE INTERVIEW</span>
            <h2 id="ip-update-title">Update Interview</h2>
            <p>{candidate.candidateName}</p>
          </div>
          <button type="button" className="ip-icon-button" onClick={onClose} aria-label="Close update interview dialog">
            <X size={19} />
          </button>
        </header>

        <form className="ip-update-form" onSubmit={submit} noValidate>
          <div className="ip-form-grid">
            <div className="ip-form-field">
              <label htmlFor="ip-round">Round</label>
              <select id="ip-round" name="round" value={values.round} onChange={updateField}>
                {ROUNDS.map(option => <option key={option}>{option}</option>)}
              </select>
            </div>
            <div className="ip-form-field">
              <label htmlFor="ip-stage">Candidate stage</label>
              <select id="ip-stage" name="currentStage" value={values.currentStage} onChange={updateField}>
                {STAGES.map(option => <option key={option}>{option}</option>)}
              </select>
            </div>
            <div className="ip-form-field">
              <label htmlFor="ip-status">Interview status</label>
              <select id="ip-status" name="status" value={values.status} onChange={updateField}>
                {INTERVIEW_STATUSES.map(option => <option key={option}>{option}</option>)}
              </select>
            </div>
            <div className="ip-form-field">
              <label htmlFor="ip-date">Date{values.status === 'Scheduled' && <span> *</span>}</label>
              <input
                id="ip-date"
                name="date"
                type="date"
                value={values.date}
                onChange={updateField}
                aria-invalid={Boolean(errors.date)}
                aria-describedby={errors.date ? 'ip-date-error' : undefined}
              />
              {errors.date && <small id="ip-date-error">{errors.date}</small>}
            </div>
            <div className="ip-form-field">
              <label htmlFor="ip-time">Time{values.status === 'Scheduled' && <span> *</span>}</label>
              <input
                id="ip-time"
                name="time"
                type="time"
                value={values.time}
                onChange={updateField}
                aria-invalid={Boolean(errors.time)}
                aria-describedby={errors.time ? 'ip-time-error' : undefined}
              />
              {errors.time && <small id="ip-time-error">{errors.time}</small>}
            </div>
            <div className="ip-form-field ip-form-field-full">
              <label htmlFor="ip-notes">Notes</label>
              <textarea
                id="ip-notes"
                name="notes"
                rows="3"
                value={values.notes}
                onChange={updateField}
                placeholder="Add interview notes"
              />
            </div>
          </div>

          {errors.interviewer && <p className="ip-form-error" role="alert">{errors.interviewer}</p>}
          {errors.form && <p className="ip-form-error" role="alert">{errors.form}</p>}

          <footer className="ip-modal-footer">
            <button type="button" className="ip-button-secondary" onClick={onClose} disabled={saving}>Cancel</button>
            <button type="submit" className="ip-button-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Interview'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}
