// SAMPLE DATA ONLY: replace these records with API-backed data later.
export const SAMPLE_CANDIDATES = [
  {
    candidateId: 'aarav-sharma',
    jobId: 1,
    candidateName: 'Aarav Sharma',
    assignedInterviewerId: 'rahul-kumar',
    currentStage: 'Technical Round'
  },
  {
    candidateId: 'priya-nair',
    jobId: 1,
    candidateName: 'Priya Nair',
    assignedInterviewerId: 'sneha-rao',
    currentStage: 'HR Round'
  },
  {
    candidateId: 'meera-krishnan',
    jobId: 1,
    candidateName: 'Meera Krishnan',
    assignedInterviewerId: null,
    currentStage: 'Technical Round'
  },
  {
    candidateId: 'karthik-raj',
    jobId: 1,
    candidateName: 'Karthik Raj',
    assignedInterviewerId: 'arjun-menon',
    currentStage: 'Rejected'
  },
  {
    candidateId: 'divya-iyer',
    jobId: 1,
    candidateName: 'Divya Iyer',
    assignedInterviewerId: 'kavya-iyer',
    currentStage: 'Selected'
  },
  {
    candidateId: 'naveen-rao',
    jobId: 1,
    candidateName: 'Naveen Rao',
    assignedInterviewerId: 'rahul-kumar',
    currentStage: 'Final Round'
  }
];

export const SAMPLE_INTERVIEWS = [
  {
    id: 'aarav-hr-1',
    candidateId: 'aarav-sharma',
    round: 'HR Round',
    date: '2026-12-17',
    time: '10:00',
    status: 'Completed',
    notes: 'Discussed experience and role expectations.',
    completedInterviewerName: 'Rahul Kumar',
    createdAt: '2026-12-14T09:00:00.000Z',
    updatedAt: '2026-12-17T10:45:00.000Z'
  },
  {
    id: 'aarav-tech-1',
    candidateId: 'aarav-sharma',
    round: 'Technical Round',
    date: '2026-12-20',
    time: '10:00',
    status: 'Completed',
    notes: 'Strong fundamentals and practical problem solving.',
    completedInterviewerName: 'Rahul Kumar',
    createdAt: '2026-12-18T08:00:00.000Z',
    updatedAt: '2026-12-20T11:00:00.000Z'
  },
  {
    id: 'priya-hr-1',
    candidateId: 'priya-nair',
    round: 'HR Round',
    date: '2026-12-22',
    time: '11:30',
    status: 'Scheduled',
    notes: '',
    completedInterviewerName: null,
    createdAt: '2026-12-15T10:00:00.000Z',
    updatedAt: '2026-12-15T10:00:00.000Z'
  },
  {
    id: 'meera-tech-1',
    candidateId: 'meera-krishnan',
    round: 'Technical Round',
    date: '',
    time: '',
    status: 'Pending',
    notes: '',
    completedInterviewerName: null,
    createdAt: '2026-12-16T10:00:00.000Z',
    updatedAt: '2026-12-16T10:00:00.000Z'
  },
  {
    id: 'karthik-final-1',
    candidateId: 'karthik-raj',
    round: 'Final Round',
    date: '2026-12-16',
    time: '14:00',
    status: 'Completed',
    notes: 'Candidate did not meet the role requirements.',
    completedInterviewerName: 'Arjun Menon',
    createdAt: '2026-12-12T08:00:00.000Z',
    updatedAt: '2026-12-16T15:00:00.000Z'
  },
  {
    id: 'divya-final-1',
    candidateId: 'divya-iyer',
    round: 'Final Round',
    date: '2026-12-15',
    time: '13:00',
    status: 'Completed',
    notes: 'Approved by the hiring panel.',
    completedInterviewerName: 'Kavya Iyer',
    createdAt: '2026-12-11T08:00:00.000Z',
    updatedAt: '2026-12-15T14:00:00.000Z'
  },
  {
    id: 'naveen-final-1',
    candidateId: 'naveen-rao',
    round: 'Final Round',
    date: '2026-12-19',
    time: '15:30',
    status: 'Cancelled',
    notes: 'Candidate requested to reschedule.',
    completedInterviewerName: null,
    createdAt: '2026-12-13T08:00:00.000Z',
    updatedAt: '2026-12-17T12:00:00.000Z'
  }
];

export const SAMPLE_INTERVIEWERS = [
  { id: 'rahul-kumar', name: 'Rahul Kumar' },
  { id: 'sneha-rao', name: 'Sneha Rao' },
  { id: 'arjun-menon', name: 'Arjun Menon' },
  { id: 'kavya-iyer', name: 'Kavya Iyer' }
];
