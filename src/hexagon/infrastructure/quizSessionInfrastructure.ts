import type { AuthPort } from '@application/ports/authPort';
import type { QuizSessionPort } from '@application/ports/quizSessionPort';
import type {
  QuizSession,
  QuizSessionBatchResult,
} from '@learncraft-spanish/shared';
import { createHttpClient } from '@infrastructure/http/client';
import { saveMyQuizSessionsEndpoint } from '@learncraft-spanish/shared';

export function createQuizSessionInfrastructure(
  apiUrl: string,
  authPort: AuthPort,
): QuizSessionPort {
  const httpClient = createHttpClient(apiUrl, authPort);

  const saveMyQuizSessions = async (
    sessions: QuizSession[],
  ): Promise<QuizSessionBatchResult> => {
    return httpClient.post<QuizSessionBatchResult>(
      saveMyQuizSessionsEndpoint.path,
      saveMyQuizSessionsEndpoint.requiredScopes,
      sessions,
    );
  };

  return { saveMyQuizSessions };
}
