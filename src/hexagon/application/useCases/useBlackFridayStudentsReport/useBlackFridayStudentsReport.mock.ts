import type { UseBlackFridayStudentsReportResult } from '@application/useCases/useBlackFridayStudentsReport/useBlackFridayStudentsReport';
import { createOverrideableMockHook } from '@testing/utils/createOverrideableMockHook';

const defaultMockResult: UseBlackFridayStudentsReportResult = {
  isLoading: false,
  isError: false,
  isSuccess: true,
  filter: 'all',
  setFilter: () => {},
  rows: [],
  totalCount: 0,
  countLabel: '0 students',
  setStarted: () => {},
  setStartDate: () => {},
  save: async () => {},
  discard: () => {},
};

export const {
  mock: mockUseBlackFridayStudentsReport,
  override: overrideMockUseBlackFridayStudentsReport,
  reset: resetMockUseBlackFridayStudentsReport,
} = createOverrideableMockHook<[], UseBlackFridayStudentsReportResult>(
  defaultMockResult,
);

export default mockUseBlackFridayStudentsReport;
