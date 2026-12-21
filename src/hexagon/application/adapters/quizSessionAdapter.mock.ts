import type { QuizSessionPort } from '@application/ports/quizSessionPort';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

// By default the API confirms every session it is sent and rejects none
const defaultMockAdapter: QuizSessionPort = {
  saveMyQuizSessions: (sessions) =>
    Promise.resolve({
      saved: sessions.map((session) => session.id),
      rejected: [],
    }),
};

export const {
  mock: mockQuizSessionAdapter,
  override: overrideMockQuizSessionAdapter,
  reset: resetMockQuizSessionAdapter,
} = createOverrideableMock<QuizSessionPort>(defaultMockAdapter);

export default mockQuizSessionAdapter;
