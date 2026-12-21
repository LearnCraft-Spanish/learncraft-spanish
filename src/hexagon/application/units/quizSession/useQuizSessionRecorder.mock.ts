import type { UseQuizSessionRecorderReturn } from '@application/units/quizSession/useQuizSessionRecorder';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';
import { vi } from 'vitest';

const defaultMockUseQuizSessionRecorder: UseQuizSessionRecorderReturn = {
  restartSession: vi.fn<UseQuizSessionRecorderReturn['restartSession']>(),
};

export const {
  mock: mockUseQuizSessionRecorder,
  override: overrideMockUseQuizSessionRecorder,
  reset: resetMockUseQuizSessionRecorder,
} = createOverrideableMock<UseQuizSessionRecorderReturn>(
  defaultMockUseQuizSessionRecorder,
);

export default mockUseQuizSessionRecorder;
