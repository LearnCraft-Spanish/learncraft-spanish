import type { BlackFridayStudent } from '@learncraft-spanish/shared';
import type { UseQueryResult } from '@tanstack/react-query';
import {
  mockUseBlackFridayStudentsReportQuery,
  overrideMockUseBlackFridayStudentsReportQuery,
  resetMockUseBlackFridayStudentsReportQuery,
} from '@application/queries/AdminReportQueries/useBlackFridayStudentsReportQuery.mock';
import {
  mockUseUpdateBlackFridayStudentMutation,
  overrideMockUseUpdateBlackFridayStudentMutation,
  resetMockUseUpdateBlackFridayStudentMutation,
} from '@application/queries/AdminReportQueries/useUpdateBlackFridayStudentMutation.mock';
import { useBlackFridayStudentsReport } from '@application/useCases/useBlackFridayStudentsReport/useBlackFridayStudentsReport';
import { act, renderHook } from '@testing-library/react';
import { createMockBlackFridayStudent } from '@testing/factories/adminReportsFactory';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock(
  '@application/queries/AdminReportQueries/useBlackFridayStudentsReportQuery',
  () => ({
    useBlackFridayStudentsReportQuery: () =>
      mockUseBlackFridayStudentsReportQuery,
  }),
);

vi.mock(
  '@application/queries/AdminReportQueries/useUpdateBlackFridayStudentMutation',
  () => ({
    useUpdateBlackFridayStudentMutation: () =>
      mockUseUpdateBlackFridayStudentMutation,
  }),
);

const ana = createMockBlackFridayStudent({
  studentId: 1,
  fullName: 'Ana Not Started',
  email: 'ana@example.test',
  currentLessonName: 'Lesson 12',
  currentLessonWeekStarts: '2026-01-04',
  conversationGroupStarted: false,
  conversationGroupStartDate: null,
});
const beto = createMockBlackFridayStudent({
  studentId: 2,
  fullName: 'Beto Started',
  email: 'beto@example.test',
  currentLessonName: null,
  currentLessonWeekStarts: null,
  conversationGroupStarted: true,
  conversationGroupStartDate: '2026-01-15',
});
const cleo = createMockBlackFridayStudent({
  studentId: 3,
  fullName: 'Cleo Not Started',
  conversationGroupStarted: false,
  conversationGroupStartDate: null,
});

function serveReport(students: BlackFridayStudent[]): void {
  overrideMockUseBlackFridayStudentsReportQuery({
    blackFridayStudentsReportQuery: {
      data: students,
      isLoading: false,
      isError: false,
      isSuccess: true,
      status: 'success',
    } as UseQueryResult<BlackFridayStudent[]>,
  });
}

function rowFor(
  result: { current: ReturnType<typeof useBlackFridayStudentsReport> },
  studentId: number,
) {
  const row = result.current.rows.find((r) => r.studentId === studentId);
  if (!row) throw new Error(`No row for student ${studentId}`);
  return row;
}

describe('useBlackFridayStudentsReport', () => {
  beforeEach(() => {
    serveReport([ana, beto, cleo]);
  });

  afterEach(() => {
    resetMockUseBlackFridayStudentsReportQuery();
    resetMockUseUpdateBlackFridayStudentMutation();
    vi.useRealTimers();
  });

  describe('rows', () => {
    it('lists every student on All, which is the default filter', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      expect(result.current.filter).toBe('all');
      expect(result.current.rows.map((row) => row.studentId)).toEqual([
        1, 2, 3,
      ]);
      expect(result.current.totalCount).toBe(3);
      expect(result.current.countLabel).toBe('3 students');
    });

    it('shows the lesson with the week it was set, or a dash with no lesson', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      expect(rowFor(result, 1)).toMatchObject({
        name: 'Ana Not Started',
        email: 'ana@example.test',
        lessonName: 'Lesson 12',
        lessonAsOf: 'as of 1/4/2026',
      });
      expect(rowFor(result, 2)).toMatchObject({
        lessonName: '—',
        lessonAsOf: null,
      });
    });

    it('only lets the date be edited while the box is ticked', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      expect(rowFor(result, 1).isStartDateEditable).toBe(false);
      expect(rowFor(result, 2).isStartDateEditable).toBe(true);
    });

    it('passes the loading and error state through', () => {
      overrideMockUseBlackFridayStudentsReportQuery({
        blackFridayStudentsReportQuery: {
          data: undefined,
          isLoading: false,
          isError: true,
          isSuccess: false,
          status: 'error',
        } as UseQueryResult<BlackFridayStudent[]>,
      });
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      expect(result.current.isError).toBe(true);
      expect(result.current.rows).toEqual([]);
      expect(result.current.totalCount).toBe(0);
    });
  });

  describe('filters', () => {
    it('shows only students who have not started on Not started', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      act(() => result.current.setFilter('notStarted'));

      expect(result.current.rows.map((row) => row.studentId)).toEqual([1, 3]);
      expect(result.current.totalCount).toBe(3);
      expect(result.current.countLabel).toBe('2 of 3 students');
    });

    it('shows only students who have started on Started', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      act(() => result.current.setFilter('started'));

      expect(result.current.rows.map((row) => row.studentId)).toEqual([2]);
    });

    it('keeps a row in the list while it is edited, until the edit is saved', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());
      act(() => result.current.setFilter('notStarted'));

      act(() => result.current.setStarted(1, true));

      expect(result.current.rows.map((row) => row.studentId)).toEqual([1, 3]);
    });
  });

  describe('editing', () => {
    it('sets the date to today when the box is ticked with no date', () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date(2026, 4, 6, 10, 30));
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      act(() => result.current.setStarted(1, true));

      expect(rowFor(result, 1)).toMatchObject({
        started: true,
        startDate: '2026-05-06',
        isStartDateEditable: true,
        isChanged: true,
      });
    });

    it('lets the admin change the date after ticking', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());
      act(() => result.current.setStarted(1, true));

      act(() => result.current.setStartDate(1, '2026-02-01'));

      expect(rowFor(result, 1).startDate).toBe('2026-02-01');
    });

    it('clears the date when the box is unticked', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      act(() => result.current.setStarted(2, false));

      expect(rowFor(result, 2)).toMatchObject({
        started: false,
        startDate: '',
        isStartDateEditable: false,
        isChanged: true,
      });
    });

    it('ignores a date typed while the box is unticked', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      act(() => result.current.setStartDate(1, '2026-02-01'));

      expect(rowFor(result, 1)).toMatchObject({
        startDate: '',
        isChanged: false,
      });
    });

    it('does not count an edit that puts the row back as saved', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      act(() => result.current.setStarted(1, true));
      act(() => result.current.setStarted(1, false));

      expect(rowFor(result, 1).isChanged).toBe(false);
    });

    it('discards edits back to the saved row', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());
      act(() => result.current.setStarted(2, false));

      act(() => result.current.discard(2));

      expect(rowFor(result, 2)).toMatchObject({
        started: true,
        startDate: '2026-01-15',
        isChanged: false,
      });
    });

    it('keeps edits to one student apart from another', () => {
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      act(() => result.current.setStarted(1, true));

      expect(rowFor(result, 3).isChanged).toBe(false);
    });
  });

  describe('save', () => {
    it('sends the edited status through the mutation, then drops the edit', async () => {
      const mutateAsync = vi.fn(async () => cleo);
      overrideMockUseUpdateBlackFridayStudentMutation({
        updateBlackFridayStudentMutation: {
          ...mockUseUpdateBlackFridayStudentMutation.updateBlackFridayStudentMutation,
          mutateAsync,
        },
      });
      const { result } = renderHook(() => useBlackFridayStudentsReport());
      act(() => result.current.setStarted(1, true));
      act(() => result.current.setStartDate(1, '2026-02-01'));

      await act(() => result.current.save(1));

      expect(mutateAsync).toHaveBeenCalledExactlyOnceWith({
        studentId: 1,
        conversationGroupStarted: true,
        conversationGroupStartDate: '2026-02-01',
      });
      expect(rowFor(result, 1)).toMatchObject({
        isChanged: false,
        isSaving: false,
        saveError: null,
      });
    });

    it('sends a null date when the box is unticked', async () => {
      const mutateAsync = vi.fn(async () => beto);
      overrideMockUseUpdateBlackFridayStudentMutation({
        updateBlackFridayStudentMutation: {
          ...mockUseUpdateBlackFridayStudentMutation.updateBlackFridayStudentMutation,
          mutateAsync,
        },
      });
      const { result } = renderHook(() => useBlackFridayStudentsReport());
      act(() => result.current.setStarted(2, false));

      await act(() => result.current.save(2));

      expect(mutateAsync).toHaveBeenCalledExactlyOnceWith({
        studentId: 2,
        conversationGroupStarted: false,
        conversationGroupStartDate: null,
      });
    });

    it('sends nothing for a student with no edits', async () => {
      const mutateAsync = vi.fn(async () => ana);
      overrideMockUseUpdateBlackFridayStudentMutation({
        updateBlackFridayStudentMutation: {
          ...mockUseUpdateBlackFridayStudentMutation.updateBlackFridayStudentMutation,
          mutateAsync,
        },
      });
      const { result } = renderHook(() => useBlackFridayStudentsReport());

      await act(() => result.current.save(1));

      expect(mutateAsync).not.toHaveBeenCalled();
    });

    it('shows the API error and keeps the edit when the save fails', async () => {
      overrideMockUseUpdateBlackFridayStudentMutation({
        updateBlackFridayStudentMutation: {
          ...mockUseUpdateBlackFridayStudentMutation.updateBlackFridayStudentMutation,
          mutateAsync: async () => {
            throw new Error('Student is not on the Black Friday list');
          },
        },
      });
      const { result } = renderHook(() => useBlackFridayStudentsReport());
      act(() => result.current.setStarted(1, true));

      await act(() => result.current.save(1));

      expect(rowFor(result, 1)).toMatchObject({
        started: true,
        isChanged: true,
        isSaving: false,
        saveError:
          'Could not save Ana Not Started: Student is not on the Black Friday list',
      });
    });

    it('clears the error when the edit is discarded', async () => {
      overrideMockUseUpdateBlackFridayStudentMutation({
        updateBlackFridayStudentMutation: {
          ...mockUseUpdateBlackFridayStudentMutation.updateBlackFridayStudentMutation,
          mutateAsync: async () => {
            throw new Error('Nope');
          },
        },
      });
      const { result } = renderHook(() => useBlackFridayStudentsReport());
      act(() => result.current.setStarted(1, true));
      await act(() => result.current.save(1));

      act(() => result.current.discard(1));

      expect(rowFor(result, 1).saveError).toBeNull();
    });

    it('marks the row as saving until the save settles', async () => {
      let finish!: () => void;
      overrideMockUseUpdateBlackFridayStudentMutation({
        updateBlackFridayStudentMutation: {
          ...mockUseUpdateBlackFridayStudentMutation.updateBlackFridayStudentMutation,
          mutateAsync: () =>
            new Promise<BlackFridayStudent>((resolve) => {
              finish = () => resolve(ana);
            }),
        },
      });
      const { result } = renderHook(() => useBlackFridayStudentsReport());
      act(() => result.current.setStarted(1, true));

      let saving!: Promise<void>;
      act(() => {
        saving = result.current.save(1);
      });
      expect(rowFor(result, 1).isSaving).toBe(true);
      expect(rowFor(result, 3).isSaving).toBe(false);

      await act(async () => {
        finish();
        await saving;
      });
      expect(rowFor(result, 1).isSaving).toBe(false);
    });
  });
});
