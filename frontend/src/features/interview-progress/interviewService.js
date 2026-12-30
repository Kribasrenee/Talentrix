import { replaceInterviewRecord } from './interviewConstants.js';
import {
  SAMPLE_CANDIDATES,
  SAMPLE_INTERVIEWS,
  SAMPLE_INTERVIEWERS
} from './interviewMockData.js';

const STORAGE_KEY = 'talentrix-interviews-v2';
const SIMULATED_DELAY_MS = 180;
const initialStore = {
  candidates: SAMPLE_CANDIDATES,
  rounds: SAMPLE_INTERVIEWS
};
let memoryStore = cloneStore(initialStore);
let idSequence = 0;

function cloneStore(store) {
  return {
    candidates: store.candidates.map(candidate => ({ ...candidate })),
    rounds: store.rounds.map(round => ({ ...round }))
  };
}

function delay() {
  return new Promise(resolve => globalThis.setTimeout(resolve, SIMULATED_DELAY_MS));
}

function readStore() {
  if (typeof window === 'undefined') return cloneStore(memoryStore);

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw === null) {
    const seed = cloneStore(initialStore);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    memoryStore = seed;
    return cloneStore(seed);
  }

  const parsed = JSON.parse(raw);
  if (!parsed || !Array.isArray(parsed.candidates) || !Array.isArray(parsed.rounds)) {
    throw new Error('Interview mock data is invalid. Clear the interview mock storage and retry.');
  }

  memoryStore = parsed;
  return cloneStore(parsed);
}

function writeStore(store) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  }
  memoryStore = cloneStore(store);
}

function newId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  idSequence += 1;
  return `interview-${Date.now()}-${idSequence}`;
}

function getInterviewer(interviewerId) {
  return SAMPLE_INTERVIEWERS.find(interviewer => interviewer.id === interviewerId) || null;
}

export async function getInterviews(jobId) {
  await delay();
  const store = readStore();

  return store.candidates
    .filter(candidate => String(candidate.jobId) === String(jobId))
    .map(candidate => ({
      ...candidate,
      assignedInterviewer: getInterviewer(candidate.assignedInterviewerId),
      rounds: store.rounds
        .filter(round => round.candidateId === candidate.candidateId)
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    }));
}

export async function getInterviewers(jobId) {
  await delay();
  if (jobId === null || jobId === undefined) {
    throw new Error('A job is required to load interviewers.');
  }
  return SAMPLE_INTERVIEWERS.map(interviewer => ({ ...interviewer }));
}

export async function createInterview(jobId, data) {
  await delay();
  const store = readStore();
  const candidate = store.candidates.find(record =>
    record.candidateId === data.candidateId &&
    String(record.jobId) === String(jobId)
  );
  if (!candidate) throw new Error('Candidate was not found for this job.');
  if (data.status === 'Scheduled' && !candidate.assignedInterviewerId) {
    throw new Error('Assign an interviewer first.');
  }

  const now = new Date().toISOString();
  const round = {
    id: newId(),
    candidateId: candidate.candidateId,
    round: data.round,
    status: data.status,
    date: data.date || '',
    time: data.time || '',
    notes: data.notes || '',
    completedInterviewerName: data.status === 'Completed'
      ? getInterviewer(candidate.assignedInterviewerId)?.name || null
      : null,
    createdAt: now,
    updatedAt: now
  };
  writeStore({ ...store, rounds: [...store.rounds, round] });
  return { ...round };
}

export async function updateInterview(id, data) {
  await delay();
  const store = readStore();
  const round = store.rounds.find(record => record.id === id);
  if (!round) throw new Error('Interview round was not found.');

  const candidate = store.candidates.find(record => record.candidateId === round.candidateId);
  if (!candidate) throw new Error('Candidate was not found for this interview.');
  const nextStatus = data.status ?? round.status;
  if (nextStatus === 'Scheduled' && !candidate.assignedInterviewerId) {
    throw new Error('Assign an interviewer first.');
  }

  const updatedAt = new Date().toISOString();
  const updates = {
    round: data.round ?? round.round,
    status: nextStatus,
    date: data.date ?? round.date,
    time: data.time ?? round.time,
    notes: data.notes ?? round.notes,
    completedInterviewerName: nextStatus === 'Completed' && round.status !== 'Completed'
      ? getInterviewer(candidate.assignedInterviewerId)?.name || null
      : round.completedInterviewerName || null
  };
  const rounds = replaceInterviewRecord(store.rounds, id, updates, updatedAt);
  const candidates = data.currentStage
    ? store.candidates.map(record =>
      record.candidateId === candidate.candidateId
        ? { ...record, currentStage: data.currentStage }
        : record
    )
    : store.candidates;

  writeStore({ candidates, rounds });
  return { ...rounds.find(record => record.id === id) };
}

export async function assignInterviewer(candidateId, interviewerId) {
  await delay();
  const store = readStore();
  if (interviewerId && !getInterviewer(interviewerId)) {
    throw new Error('The selected interviewer is not available.');
  }

  let found = false;
  const candidates = store.candidates.map(candidate => {
    if (candidate.candidateId !== candidateId) return candidate;
    found = true;
    if (!interviewerId && store.rounds.some(round =>
      round.candidateId === candidateId && round.status === 'Scheduled'
    )) {
      throw new Error('Cancel scheduled rounds before unassigning this interviewer.');
    }
    return { ...candidate, assignedInterviewerId: interviewerId || null };
  });
  if (!found) throw new Error('Candidate was not found.');

  writeStore({ ...store, candidates });
  return { ...candidates.find(candidate => candidate.candidateId === candidateId) };
}
