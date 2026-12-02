import type { BlackFridayStudent } from '@learncraft-spanish/shared';
import {
  mockAdminReportsAdapter,
  overrideMockAdminReportsAdapter,
} from '@application/adapters/AdminReports/adminReportsAdapter.mock';
import { useBlackFridayStudentsReportQuery } from '@application/queries/AdminReportQueries/useBlackFridayStudentsReportQuery';
import { useUpdateBlackFridayStudentMutation } from '@application/queries/AdminReportQueries/useUpdateBlackFridayStudentMutation';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createMockBlackFridayStudent } from '@testing/factories/adminReportsFactory';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { describe, expect, it } from 'vitest';

const ana = createMockBlackFridayStudent({
  studentId: 7,
  fullName: 'Ana',
  conversationGroupStarted: false,
  conversationGroupStartDate: null,
});
const beto = createMockBlackFridayStudent({
  studentId: 8,
  fullName: 'Beto',
  conversationGroupStarted: false,
  conversationGroupStartDate: null,
});

/** Serves the report from one list that saves change, the way the API does */
function serveReport(): void {
  let rows: BlackFridayStudent[] = [ana, beto];
  overrideMockAdminReportsAdapter({
    getBlackFridayStudentsReport: async () => rows,
    updateBlackFridayStudent: async (command) => {
      const saved = { ...ana, ...command };
      rows = rows.map((row) =>
        row.studentId === saved.studentId ? saved : row,
      );
      return saved;
    },
  });
}

async function renderReportAndMutation() {
  const rendered = renderHook(
    () => ({
      ...useBlackFridayStudentsReportQuery(),
      ...useUpdateBlackFridayStudentMutation(),
    }),
    { wrapper: TestQueryClientProvider },
  );
  await waitFor(() =>
    expect(
      rendered.result.current.blackFridayStudentsReportQuery.isSuccess,
    ).toBe(true),
  );
  return rendered;
}

describe('useUpdateBlackFridayStudentMutation', () => {
  it('sends the command through the adapter and returns the saved row', async () => {
    serveReport();
    const { result } = await renderReportAndMutation();
    const command = {
      studentId: 7,
      conversationGroupStarted: true,
      conversationGroupStartDate: '2026-01-15',
    };

    const saved = await act(() =>
      result.current.updateBlackFridayStudentMutation.mutateAsync(command),
    );

    expect(
      mockAdminReportsAdapter.updateBlackFridayStudent,
    ).toHaveBeenCalledExactlyOnceWith(command);
    expect(saved).toMatchObject(command);
  });

  it('refetches the report after a save and shows the saved row', async () => {
    serveReport();
    const { result } = await renderReportAndMutation();
    expect(
      mockAdminReportsAdapter.getBlackFridayStudentsReport,
    ).toHaveBeenCalledOnce();

    await act(() =>
      result.current.updateBlackFridayStudentMutation.mutateAsync({
        studentId: 7,
        conversationGroupStarted: true,
        conversationGroupStartDate: '2026-01-15',
      }),
    );

    expect(
      mockAdminReportsAdapter.getBlackFridayStudentsReport,
    ).toHaveBeenCalledTimes(2);
    await waitFor(() =>
      expect(
        result.current.blackFridayStudentsReportQuery.data?.[0],
      ).toMatchObject({
        studentId: 7,
        conversationGroupStarted: true,
        conversationGroupStartDate: '2026-01-15',
      }),
    );
    expect(result.current.blackFridayStudentsReportQuery.data?.[1]).toEqual(
      beto,
    );
  });

  it('exposes the API error and leaves the report as it was when the save fails', async () => {
    serveReport();
    overrideMockAdminReportsAdapter({
      updateBlackFridayStudent: async () => {
        throw new Error('Student is not on the Black Friday list');
      },
    });
    const { result } = await renderReportAndMutation();

    await act(async () => {
      await expect(
        result.current.updateBlackFridayStudentMutation.mutateAsync({
          studentId: 7,
          conversationGroupStarted: true,
          conversationGroupStartDate: null,
        }),
      ).rejects.toThrow('Student is not on the Black Friday list');
    });

    await waitFor(() =>
      expect(result.current.updateBlackFridayStudentMutation.isError).toBe(
        true,
      ),
    );
    expect(result.current.blackFridayStudentsReportQuery.data).toEqual([
      ana,
      beto,
    ]);
    expect(
      mockAdminReportsAdapter.getBlackFridayStudentsReport,
    ).toHaveBeenCalledOnce();
  });
});
