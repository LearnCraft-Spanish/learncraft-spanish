import { overrideMockAdminReportsAdapter } from '@application/adapters/AdminReports/adminReportsAdapter.mock';
import { overrideMockAuthAdapter } from '@application/adapters/authAdapter.mock';
import { useBlackFridayStudentsReportQuery } from '@application/queries/AdminReportQueries/useBlackFridayStudentsReportQuery';
import { renderHook, waitFor } from '@testing-library/react';
import { createMockBlackFridayStudentList } from '@testing/factories/adminReportsFactory';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { describe, expect, it } from 'vitest';

describe('useBlackFridayStudentsReportQuery', () => {
  it('fetches the Black Friday students', async () => {
    const mockData = createMockBlackFridayStudentList(2);
    overrideMockAdminReportsAdapter({
      getBlackFridayStudentsReport: async () => mockData,
    });

    const { result } = renderHook(() => useBlackFridayStudentsReportQuery(), {
      wrapper: TestQueryClientProvider,
    });

    expect(result.current.blackFridayStudentsReportQuery.isLoading).toBe(true);
    await waitFor(() =>
      expect(result.current.blackFridayStudentsReportQuery.isSuccess).toBe(
        true,
      ),
    );
    expect(result.current.blackFridayStudentsReportQuery.data).toEqual(
      mockData,
    );
  });

  it('returns an empty array when the list is empty', async () => {
    overrideMockAdminReportsAdapter({
      getBlackFridayStudentsReport: async () => [],
    });

    const { result } = renderHook(() => useBlackFridayStudentsReportQuery(), {
      wrapper: TestQueryClientProvider,
    });

    await waitFor(() =>
      expect(result.current.blackFridayStudentsReportQuery.isSuccess).toBe(
        true,
      ),
    );
    expect(result.current.blackFridayStudentsReportQuery.data).toEqual([]);
  });

  it('exposes error state when the fetch fails', async () => {
    overrideMockAdminReportsAdapter({
      getBlackFridayStudentsReport: async () => {
        throw new Error('Failed to fetch Black Friday students');
      },
    });

    const { result } = renderHook(() => useBlackFridayStudentsReportQuery(), {
      wrapper: TestQueryClientProvider,
    });

    await waitFor(() =>
      expect(result.current.blackFridayStudentsReportQuery.isError).toBe(true),
    );
    expect(result.current.blackFridayStudentsReportQuery.data).toBeUndefined();
  });

  it('does not fetch when the user is not an admin', async () => {
    overrideMockAuthAdapter({ isAdmin: false });

    const { result } = renderHook(() => useBlackFridayStudentsReportQuery(), {
      wrapper: TestQueryClientProvider,
    });

    await waitFor(() =>
      expect(result.current.blackFridayStudentsReportQuery.isLoading).toBe(
        false,
      ),
    );
    expect(result.current.blackFridayStudentsReportQuery.status).toBe(
      'pending',
    );
    expect(result.current.blackFridayStudentsReportQuery.data).toBeUndefined();
  });
});
