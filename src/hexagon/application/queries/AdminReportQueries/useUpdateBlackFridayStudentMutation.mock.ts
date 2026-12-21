import type { UpdateBlackFridayStudentCommand } from '@application/ports/AdminReports/adminReportsPort';
import type { UseUpdateBlackFridayStudentMutationReturn } from '@application/queries/AdminReportQueries/useUpdateBlackFridayStudentMutation';
import type { BlackFridayStudent } from '@learncraft-spanish/shared';
import type { UseMutationResult } from '@tanstack/react-query';
import { createMockBlackFridayStudent } from '@testing/factories/adminReportsFactory';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

const defaultMockImplementation: UseUpdateBlackFridayStudentMutationReturn = {
  updateBlackFridayStudentMutation: {
    data: undefined,
    isIdle: true,
    isPending: false,
    isSuccess: false,
    isError: false,
    error: null,
    mutate: () => {},
    mutateAsync: async (command: UpdateBlackFridayStudentCommand) =>
      createMockBlackFridayStudent(command),
    reset: () => {},
    status: 'idle',
    variables: undefined,
    context: undefined,
    failureCount: 0,
    failureReason: null,
    submittedAt: 0,
  } as unknown as UseMutationResult<
    BlackFridayStudent,
    Error,
    UpdateBlackFridayStudentCommand
  >,
};

export const {
  mock: mockUseUpdateBlackFridayStudentMutation,
  override: overrideMockUseUpdateBlackFridayStudentMutation,
  reset: resetMockUseUpdateBlackFridayStudentMutation,
} = createOverrideableMock<UseUpdateBlackFridayStudentMutationReturn>(
  defaultMockImplementation,
);
export default mockUseUpdateBlackFridayStudentMutation;
