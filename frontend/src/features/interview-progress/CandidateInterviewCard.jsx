import { useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  PencilLine,
  UserRound
} from 'lucide-react';
import {
  INTERVIEW_STATUS_CLASSES,
  STAGES
} from './interviewConstants.js';

function formatInterviewDate(date, time) {
  if (!date) return 'Awaiting scheduling';
  const parsed = new Date(`${date}T${time || '00:00'}`);
  const values = new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: time ? '2-digit' : undefined,
    minute: time ? '2-digit' : undefined,
    hour12: true
  }).formatToParts(parsed);
  const part = type => values.find(value => value.type === type)?.value || '';
  const dateLabel = `${part('day')} ${part('month')} ${part('year')}`;
  if (!time) return dateLabel;
  return `${dateLabel} · ${part('hour')}:${part('minute')} ${part('dayPeriod').toUpperCase()}`;
}

function CandidateStageTracker({ currentStage }) {
  const currentIndex = STAGES.indexOf(currentStage);
  const terminal = currentStage === 'Selected' || currentStage === 'Rejected';
  const steps = [
    ...STAGES.slice(0, 4),
    terminal ? currentStage : 'Selected / Rejected'
  ];

  return (
    <ol className="ip-candidate-stage-tracker" aria-label={`Candidate stage: ${currentStage}`}>
      {steps.map((stage, index) => {
        const isTerminalStep = index === 4;
        const isCurrent = stage === currentStage;
        const isComplete = isTerminalStep
          ? terminal
          : terminal || index < currentIndex;
        const className = isCurrent ? 'current' : isComplete ? 'complete' : 'upcoming';

        return (
          <li className={`ip-stage-step ${className}`} key={stage} aria-current={isCurrent ? 'step' : undefined}>
            <span className="ip-stage-marker">
              {isComplete && !isCurrent ? <Check size={12} aria-hidden="true" /> : index + 1}
            </span>
            <span>{stage}</span>
          </li>
        );
      })}
    </ol>
  );
}

function InterviewDetails({ round }) {
  if (!round) {
    return <p className="ip-no-round">No interview rounds have been added.</p>;
  }

  return (
    <div className="ip-interview-details">
      <span>
        <CalendarDays size={15} aria-hidden="true" />
        {round.round} · {formatInterviewDate(round.date, round.time)}
      </span>
      {round.status === 'Completed' && round.completedInterviewerName && (
        <span className="ip-completed-interviewer">
          <UserRound size={15} aria-hidden="true" />
          Conducted by {round.completedInterviewerName}
        </span>
      )}
    </div>
  );
}

function InterviewHistory({ rounds }) {
  if (!rounds.length) return null;

  return (
    <ol className="ip-history-list">
      {rounds.map(round => (
        <li key={round.id}>
          <strong>{round.round} · {formatInterviewDate(round.date, round.time)}</strong>
          <span>
            {round.status}
            {round.status === 'Completed' && round.completedInterviewerName
              ? ` · Conducted by ${round.completedInterviewerName}`
              : ''}
          </span>
        </li>
      ))}
    </ol>
  );
}

export default function CandidateInterviewCard({
  candidate,
  round,
  history,
  onEdit,
  onAssign
}) {
  const [historyOpen, setHistoryOpen] = useState(false);
  const status = round?.status || 'Pending';
  const statusClass = INTERVIEW_STATUS_CLASSES[status] || 'pending';

  return (
    <article className="ip-candidate-card">
      <div className="ip-candidate-main">
        <div className="ip-candidate-heading">
          <div>
            <h3>{candidate.candidateName}</h3>
            <span className="ip-candidate-stage">{candidate.currentStage}</span>
          </div>
          <span className={`ip-status-badge ${statusClass}`}>{status}</span>
        </div>

        <CandidateStageTracker currentStage={candidate.currentStage} />

        <div className="ip-assignment-row">
          <span>
            Interviewer: <strong>{candidate.assignedInterviewer?.name || 'Unassigned'}</strong>
          </span>
          <button type="button" className="ip-assignment-button" onClick={() => onAssign(candidate)}>
            {candidate.assignedInterviewerId ? 'Change' : 'Assign'}
          </button>
        </div>

        <InterviewDetails round={round} />

        <div className="ip-candidate-actions">
          {round && (
            <button type="button" className="ip-edit-button" onClick={() => onEdit(candidate, round)}>
              <PencilLine size={14} aria-hidden="true" />
              Update
            </button>
          )}
          {history.length > 0 && (
            <button
              type="button"
              className="ip-history-toggle"
              aria-expanded={historyOpen}
              onClick={() => setHistoryOpen(open => !open)}
            >
              <Clock3 size={14} aria-hidden="true" />
              {historyOpen ? 'Hide earlier rounds' : `History (${history.length})`}
              <ChevronDown size={14} className={historyOpen ? 'is-open' : ''} aria-hidden="true" />
            </button>
          )}
        </div>

        {historyOpen && <InterviewHistory rounds={history} />}
      </div>
    </article>
  );
}
