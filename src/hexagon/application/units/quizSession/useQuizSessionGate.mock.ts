import type { UseQuizSessionGateReturn } from '@application/units/quizSession/useQuizSessionGate';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

const defaultMockUseQuizSessionGate: UseQuizSessionGateReturn = {
  userRecordId: null,
  studentRole: null,
};

export const {
  mock: mockUseQuizSessionGate,
  override: overrideMockUseQuizSessionGate,
  reset: resetMockUseQuizSessionGate,
} = createOverrideableMock<UseQuizSessionGateReturn>(
  defaultMockUseQuizSessionGate,
);

export default mockUseQuizSessionGate;
