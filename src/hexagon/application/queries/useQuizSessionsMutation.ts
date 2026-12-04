import type {
  QuizSession,
  QuizSessionBatchResult,
} from '@learncraft-spanish/shared';
import { useQuizSessionAdapter } from '@application/adapters/quizSessionAdapter';
import { useCallback } from 'react';

export interface UseQuizSessionsMutationReturn {
  /**
   * Sends one batch (at most `QUIZ_SESSION_BATCH_MAX` sessions) and resolves
   * with the API's answer. Rejects when the request fails. The request is not
   * tied to the caller staying mounted.
   */
  saveQuizSessions: (
    sessions: QuizSession[],
  ) => Promise<QuizSessionBatchResult>;
}

/**
 * A plain adapter call, not React Query's `useMutation`: nothing displays this
 * request's state, and `useMutation` would re-render every quiz that records a
 * session each time the request starts and ends. That departs from the other
 * mutation hooks in this folder on purpose.
 */
export function useQuizSessionsMutation(): UseQuizSessionsMutationReturn {
  const { saveMyQuizSessions } = useQuizSessionAdapter();

  const saveQuizSessions = useCallback(
    (sessions: QuizSession[]): Promise<QuizSessionBatchResult> =>
      saveMyQuizSessions(sessions),
    [saveMyQuizSessions],
  );

  return { saveQuizSessions };
}
