import { useMemo } from 'react';
import { getLatestRound } from './interviewConstants.js';
import CandidateInterviewCard from './CandidateInterviewCard.jsx';

export default function CandidateInterviewList({
  candidates,
  stage,
  status,
  interviewer,
  search,
  loading,
  onEdit,
  onAssign
}) {
  const candidateRows = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return candidates
      .map(candidate => ({
        candidate,
        round: getLatestRound(candidate.rounds),
        history: candidate.rounds
          .slice()
          .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
          .slice(1)
      }))
      .filter(({ candidate, round }) =>
        (!stage || candidate.currentStage === stage) &&
        (!status || round?.status === status) &&
        (!interviewer || (
          interviewer === 'unassigned'
            ? !candidate.assignedInterviewerId
            : candidate.assignedInterviewerId === interviewer
        )) &&
        (!normalizedSearch || candidate.candidateName.toLocaleLowerCase().includes(normalizedSearch))
      )
      .sort((left, right) => left.candidate.candidateName.localeCompare(right.candidate.candidateName));
  }, [candidates, stage, status, interviewer, search]);

  if (loading) {
    return (
      <div className="ip-candidate-list" aria-label="Loading candidates" aria-busy="true">
        {[1, 2, 3].map(item => (
          <div className="ip-skeleton-card" key={item}>
            <span />
            <span />
            <span />
          </div>
        ))}
      </div>
    );
  }

  if (!candidateRows.length) {
    return (
      <div className="ip-empty-state">
        <div aria-hidden="true">—</div>
        <h3>No matching candidates</h3>
        <p>Try changing the stage, status, interviewer, or candidate name filters.</p>
      </div>
    );
  }

  return (
    <div className="ip-candidate-list">
      {candidateRows.map(({ candidate, round, history }) => (
        <CandidateInterviewCard
          key={candidate.candidateId}
          candidate={candidate}
          round={round}
          history={history}
          onEdit={onEdit}
          onAssign={onAssign}
        />
      ))}
    </div>
  );
}
