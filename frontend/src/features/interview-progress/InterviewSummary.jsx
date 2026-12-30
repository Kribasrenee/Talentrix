import {
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  UserRoundX,
  Users,
  XCircle
} from 'lucide-react';
import { STAGES } from './interviewConstants.js';

const SUMMARY_CARDS = [
  { key: 'totalCandidates', label: 'Total Candidates', icon: Users },
  { key: 'unassigned', label: 'Unassigned', icon: UserRoundX },
  { key: 'scheduled', label: 'Scheduled', icon: CalendarCheck2 },
  { key: 'completed', label: 'Completed', icon: CheckCircle2 },
  { key: 'pending', label: 'Pending', icon: Clock3 },
  { key: 'cancelled', label: 'Cancelled', icon: XCircle }
];

export default function InterviewSummary({ summary }) {
  return (
    <section className="ip-summary" aria-label="Interview summary">
      <div className="ip-summary-cards">
        {SUMMARY_CARDS.map(({ key, label, icon: Icon }) => (
          <article className="ip-summary-card" key={key}>
            <div className="ip-summary-card-top">
              <span>{label}</span>
              <Icon size={16} aria-hidden="true" />
            </div>
            <strong>{summary[key]}</strong>
          </article>
        ))}
      </div>

      <div className="ip-stage-strip" aria-label="Candidate count by stage">
        {STAGES.map(stage => (
          <div className="ip-stage-item" key={stage}>
            <span>{stage}</span>
            <strong>{summary.stages[stage]}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}
