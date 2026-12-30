export const STAGES = [
  'Application Review',
  'HR Round',
  'Technical Round',
  'Final Round',
  'Selected',
  'Rejected'
];

export const ROUNDS = [...STAGES.slice(0, 4)];

export const INTERVIEW_STATUSES = [
  'Pending',
  'Scheduled',
  'Completed',
  'Cancelled'
];

export const INTERVIEW_STATUS_CLASSES = {
  Pending: 'pending',
  Scheduled: 'scheduled',
  Completed: 'completed',
  Cancelled: 'cancelled'
};

export function getLatestRound(rounds = []) {
  return [...rounds].sort((left, right) => right.createdAt.localeCompare(left.createdAt))[0] || null;
}

export function summarizeInterviews(candidates) {
  const stages = Object.fromEntries(STAGES.map(stage => [stage, 0]));
  const summary = {
    totalCandidates: candidates.length,
    unassigned: candidates.filter(candidate => !candidate.assignedInterviewerId).length,
    scheduled: 0,
    completed: 0,
    pending: 0,
    cancelled: 0,
    stages
  };

  candidates.forEach(candidate => {
    const round = getLatestRound(candidate.rounds);
    if (round) {
      const status = round.status.toLowerCase();
      if (Object.prototype.hasOwnProperty.call(summary, status)) {
        summary[status] += 1;
      }
    }

    if (Object.prototype.hasOwnProperty.call(stages, candidate.currentStage)) {
      stages[candidate.currentStage] += 1;
    }
  });

  return summary;
}

export function replaceInterviewRecord(rounds, id, updates, updatedAt) {
  let found = false;
  const updated = rounds.map(round => {
    if (round.id !== id) return round;
    found = true;
    return { ...round, ...updates, updatedAt };
  });

  if (!found) throw new Error('Interview round was not found.');
  return updated;
}

export function validateInterview(values, interviewerAssigned, isNew = false) {
  const errors = {};
  if (values.status === 'Scheduled' && !interviewerAssigned) {
    errors.interviewer = 'Assign an interviewer first.';
  }
  if (values.status === 'Scheduled' && !values.date) {
    errors.date = 'Choose a date for a scheduled interview.';
  }
  if (values.status === 'Scheduled' && !values.time) {
    errors.time = 'Choose a time for a scheduled interview.';
  }
  if (isNew && values.status === 'Scheduled' && values.date && values.time) {
    const scheduledAt = new Date(`${values.date}T${values.time}`);
    if (scheduledAt.getTime() < Date.now()) {
      errors.date = 'A new interview cannot be scheduled in the past.';
    }
  }
  return errors;
}
