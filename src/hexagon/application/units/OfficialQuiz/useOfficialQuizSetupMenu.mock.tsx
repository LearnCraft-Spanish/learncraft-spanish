import type { UseOfficialQuizSetupMenuReturnType } from '@application/units/OfficialQuiz/useOfficialQuizSetupMenu';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';
import { vi } from 'vitest';

const defaultMockState: UseOfficialQuizSetupMenuReturnType = {
  selectedQuizGroup: null,
  setSelectedQuizGroup: vi.fn<(quizGroupId: number) => void>(),
  quizNumber: 0,
  setUserSelectedQuizNumber: vi.fn<(quizNumber: number) => void>(),
  quizOptions: [],
  quizGroups: [],
  startQuiz: vi.fn<() => void>(),
};

export const {
  mock: mockUseOfficialQuizSetupMenu,
  override: overrideMockUseOfficialQuizSetupMenu,
  reset: resetMockUseOfficialQuizSetupMenu,
} = createOverrideableMock<UseOfficialQuizSetupMenuReturnType>(
  defaultMockState,
);
