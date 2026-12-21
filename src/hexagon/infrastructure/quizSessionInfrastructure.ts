import type { AuthPort } from '@application/ports/authPort';
import type { QuizSessionPort } from '@application/ports/quizSessionPort';
import type {
  QuizSession,
  QuizSessionBatchResult,
} from '@learncraft-spanish/shared';
import { createQuizSessionRequestFailure } from '@domain/quizSession/quizSessionRequestFailure';
import { createHttpClient } from '@infrastructure/http/client';
import { saveMyQuizSessionsEndpoint } from '@learncraft-spanish/shared';

/** The HTTP status of a failed request, or null when the API did not answer. */
function httpStatusOf(error: unknown): number | null {
  if (typeof error !== 'object' || error === null || !('response' in error)) {
    return null;
  }
  const { response } = error;
  if (typeof response !== 'object' || response === null) {
    return null;
  }
  return 'status' in response && typeof response.status === 'number'
    ? response.status
    : null;
}

export function createQuizSessionInfrastructure(
  apiUrl: string,
  authPort: AuthPort,
): QuizSessionPort {
  const httpClient = createHttpClient(apiUrl, authPort);

  const saveMyQuizSessions = async (
    sessions: QuizSession[],
  ): Promise<QuizSessionBatchResult> => {
    try {
      return await httpClient.post<QuizSessionBatchResult>(
        saveMyQuizSessionsEndpoint.path,
        saveMyQuizSessionsEndpoint.requiredScopes,
        sessions,
      );
    } catch (error) {
      throw createQuizSessionRequestFailure(
        error instanceof Error ? error.message : 'Saving Quiz Sessions failed',
        httpStatusOf(error),
        error,
      );
    }
  };

  return { saveMyQuizSessions };
}
