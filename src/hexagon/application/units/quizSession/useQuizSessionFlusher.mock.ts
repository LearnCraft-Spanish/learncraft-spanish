import type { UseQuizSessionFlusherReturn } from '@application/units/quizSession/useQuizSessionFlusher';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';
import { vi } from 'vitest';

const defaultMockUseQuizSessionFlusher: UseQuizSessionFlusherReturn = {
  flush: vi.fn<UseQuizSessionFlusherReturn['flush']>(() => Promise.resolve()),
};

export const {
  mock: mockUseQuizSessionFlusher,
  override: overrideMockUseQuizSessionFlusher,
  reset: resetMockUseQuizSessionFlusher,
} = createOverrideableMock<UseQuizSessionFlusherReturn>(
  defaultMockUseQuizSessionFlusher,
);

export default mockUseQuizSessionFlusher;
