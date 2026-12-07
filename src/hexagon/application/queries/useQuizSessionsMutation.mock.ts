import type { UseQuizSessionsMutationReturn } from '@application/queries/useQuizSessionsMutation';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

// By default the API confirms every session it is sent and rejects none
const defaultMockUseQuizSessionsMutation: UseQuizSessionsMutationReturn = {
  saveQuizSessions: (sessions) =>
    Promise.resolve({
      saved: sessions.map((session) => session.id),
      rejected: [],
    }),
};

export const {
  mock: mockUseQuizSessionsMutation,
  override: overrideMockUseQuizSessionsMutation,
  reset: resetMockUseQuizSessionsMutation,
} = createOverrideableMock<UseQuizSessionsMutationReturn>(
  defaultMockUseQuizSessionsMutation,
);

export default mockUseQuizSessionsMutation;
