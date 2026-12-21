import type { QuizSessionPort } from '@application/ports/quizSessionPort';
import { useAuthAdapter } from '@application/adapters/authAdapter';
import { config } from '@config';
import { createQuizSessionInfrastructure } from '@infrastructure/quizSessionInfrastructure';

export function useQuizSessionAdapter(): QuizSessionPort {
  const apiUrl = config.backendDomain;
  const auth = useAuthAdapter();
  return createQuizSessionInfrastructure(apiUrl, auth);
}
