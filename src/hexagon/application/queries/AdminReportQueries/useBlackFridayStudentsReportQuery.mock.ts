import type { UseBlackFridayStudentsReportQueryReturn } from '@application/queries/AdminReportQueries/useBlackFridayStudentsReportQuery';
import type { BlackFridayStudent } from '@learncraft-spanish/shared';
import type { UseQueryResult } from '@tanstack/react-query';
import { createMockBlackFridayStudentList } from '@testing/factories/adminReportsFactory';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

const defaultMockData: BlackFridayStudent[] =
  createMockBlackFridayStudentList(2);

const defaultMockReturn: UseBlackFridayStudentsReportQueryReturn = {
  blackFridayStudentsReportQuery: {
    data: defaultMockData,
    isLoading: false,
    isError: false,
    isSuccess: true,
    status: 'success',
  } as UseQueryResult<BlackFridayStudent[]>,
};

export const {
  mock: mockUseBlackFridayStudentsReportQuery,
  override: overrideMockUseBlackFridayStudentsReportQuery,
  reset: resetMockUseBlackFridayStudentsReportQuery,
} = createOverrideableMock(defaultMockReturn);

export default mockUseBlackFridayStudentsReportQuery;
