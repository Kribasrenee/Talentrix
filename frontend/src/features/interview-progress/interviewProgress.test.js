import assert from 'node:assert/strict';
import test from 'node:test';
import { summarizeInterviews, validateInterview } from './interviewConstants.js';
import {
  assignInterviewer,
  getInterviews,
  updateInterview
} from './interviewService.js';

test('summary counts latest rounds, current stages, and unassigned candidates', () => {
  const summary = summarizeInterviews([
    {
      candidateId: 'candidate-a',
      assignedInterviewerId: 'rahul-kumar',
      currentStage: 'Technical Round',
      rounds: [
        { createdAt: '2026-12-10T10:00:00.000Z', status: 'Scheduled' },
        { createdAt: '2026-12-12T10:00:00.000Z', status: 'Completed' }
      ]
    },
    {
      candidateId: 'candidate-b',
      assignedInterviewerId: null,
      currentStage: 'Application Review',
      rounds: [{ createdAt: '2026-12-11T10:00:00.000Z', status: 'Pending' }]
    }
  ]);

  assert.deepEqual(summary, {
    totalCandidates: 2,
    unassigned: 1,
    scheduled: 0,
    completed: 1,
    pending: 1,
    cancelled: 0,
    stages: {
      'Application Review': 1,
      'HR Round': 0,
      'Technical Round': 1,
      'Final Round': 0,
      Selected: 0,
      Rejected: 0
    }
  });
});

test('a scheduled round cannot be saved while its candidate is unassigned', async () => {
  const [meera] = await getInterviews(1).then(candidates =>
    candidates.filter(candidate => candidate.candidateId === 'meera-krishnan')
  );
  const round = meera.rounds[0];
  const errors = validateInterview({
    status: 'Scheduled',
    date: '2026-12-22',
    time: '11:30'
  }, Boolean(meera.assignedInterviewerId));

  assert.equal(errors.interviewer, 'Assign an interviewer first.');
  await assert.rejects(
    updateInterview(round.id, {
      status: 'Scheduled',
      date: '2026-12-22',
      time: '11:30'
    }),
    /Assign an interviewer first\./
  );

  const candidates = await getInterviews(1);
  const priya = candidates.find(candidate => candidate.candidateId === 'priya-nair');
  await assert.rejects(
    assignInterviewer(priya.candidateId, null),
    /Cancel scheduled rounds before unassigning this interviewer\./
  );
});

test('assigning and reassigning does not change completed-round interviewer snapshots', async () => {
  const candidates = await getInterviews(1);
  const aarav = candidates.find(candidate => candidate.candidateId === 'aarav-sharma');
  const originalSnapshots = aarav.rounds.map(round => round.completedInterviewerName);

  assert.equal(aarav.assignedInterviewer.name, 'Rahul Kumar');
  assert(originalSnapshots.every(name => name === 'Rahul Kumar'));

  await assignInterviewer(aarav.candidateId, 'sneha-rao');
  const reassigned = (await getInterviews(1))
    .find(candidate => candidate.candidateId === 'aarav-sharma');

  assert.equal(reassigned.assignedInterviewer.name, 'Sneha Rao');
  assert.deepEqual(
    reassigned.rounds.map(round => round.completedInterviewerName),
    originalSnapshots
  );

  const [meera] = (await getInterviews(1))
    .filter(candidate => candidate.candidateId === 'meera-krishnan');
  await assignInterviewer(meera.candidateId, 'arjun-menon');
  const assigned = (await getInterviews(1))
    .find(candidate => candidate.candidateId === 'meera-krishnan');
  assert.equal(assigned.assignedInterviewer.name, 'Arjun Menon');
});

test('completing an interview preserves candidate stage, other candidates, and the job', async () => {
  const job = {
    id: 1,
    status: 'Active',
    recruitmentDeadline: '2027-01-31',
    applicants: 86,
    shortlisted: 24
  };
  const originalJob = { ...job };
  const before = await getInterviews(job.id);
  const candidate = before.find(record => record.candidateId === 'priya-nair');
  const round = candidate.rounds[0];
  const otherCandidatesBefore = before.filter(record => record.candidateId !== candidate.candidateId);

  await updateInterview(round.id, {
    status: 'Completed',
    currentStage: candidate.currentStage
  });

  const after = await getInterviews(job.id);
  const completedCandidate = after.find(record => record.candidateId === candidate.candidateId);
  const completedRound = completedCandidate.rounds.find(record => record.id === round.id);
  const otherCandidatesAfter = after.filter(record => record.candidateId !== candidate.candidateId);

  assert.equal(completedRound.status, 'Completed');
  assert.equal(completedRound.completedInterviewerName, 'Sneha Rao');
  assert.equal(completedCandidate.currentStage, candidate.currentStage);
  assert.deepEqual(otherCandidatesAfter, otherCandidatesBefore);
  assert.deepEqual(job, originalJob);
});
