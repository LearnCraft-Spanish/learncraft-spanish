import type {
  QuizSession,
  QuizSessionBatchResult,
} from '@learncraft-spanish/shared';
import { useQuizSessionAdapter } from '@application/adapters/quizSessionAdapter';
import { useMutation } from '@tanstack/react-query';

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

export function useQuizSessionsMutation(): UseQuizSessionsMutationReturn {
  const { saveMyQuizSessions } = useQuizSessionAdapter();

  const { mutateAsync } = useMutation({
    mutationFn: (sessions: QuizSession[]) => saveMyQuizSessions(sessions),
  });

  return { saveQuizSessions: mutateAsync };
}
