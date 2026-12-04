import type {
  QuizSession,
  QuizSessionBatchResult,
} from '@learncraft-spanish/shared';

/**
 * Saving the logged-in student's Quiz Sessions.
 *
 * One call carries at most `QUIZ_SESSION_BATCH_MAX` sessions. The API saves
 * the valid ones (idempotent on `id`) and answers with `saved` (every id it
 * now holds) and `rejected` (each failing id with the reason).
 */
export interface QuizSessionPort {
  saveMyQuizSessions: (
    sessions: QuizSession[],
  ) => Promise<QuizSessionBatchResult>;
}
