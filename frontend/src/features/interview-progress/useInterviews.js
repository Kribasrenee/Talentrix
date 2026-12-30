import { useCallback, useEffect, useState } from 'react';
import {
  assignInterviewer,
  getInterviewers,
  getInterviews,
  updateInterview
} from './interviewService.js';

export default function useInterviews(jobId) {
  const [candidates, setCandidates] = useState([]);
  const [interviewers, setInterviewers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [nextCandidates, nextInterviewers] = await Promise.all([
        getInterviews(jobId),
        getInterviewers(jobId)
      ]);
      setCandidates(nextCandidates);
      setInterviewers(nextInterviewers);
      return true;
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'Unable to load interview progress.');
      return false;
    } finally {
      setLoading(false);
    }
  }, [jobId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) refresh();
    });
    return () => {
      active = false;
    };
  }, [refresh]);

  const update = useCallback(async (id, data) => {
    try {
      await updateInterview(id, data);
      const refreshed = await refresh();
      if (!refreshed) {
        throw new Error('Interview saved, but the latest data could not be loaded. Retry to refresh.');
      }
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : 'Unable to update the interview.';
      throw new Error(message, { cause: caughtError });
    }
  }, [refresh]);

  const assign = useCallback(async (candidateId, interviewerId) => {
    try {
      await assignInterviewer(candidateId, interviewerId);
      const refreshed = await refresh();
      if (!refreshed) {
        throw new Error('Interviewer assignment was saved, but the latest data could not be loaded. Retry to refresh.');
      }
    } catch (caughtError) {
      const message = caughtError instanceof Error ? caughtError.message : 'Unable to assign this interviewer.';
      throw new Error(message, { cause: caughtError });
    }
  }, [refresh]);

  return { candidates, interviewers, loading, error, refresh, update, assign };
}
