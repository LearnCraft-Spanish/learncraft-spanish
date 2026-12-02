import type {
  BlackFridayStudentDraft,
  BlackFridayStudentFilter,
} from '@domain/functions/blackFridayStudents';
import type { BlackFridayStudent } from '@learncraft-spanish/shared';
import { useBlackFridayStudentsReportQuery } from '@application/queries/AdminReportQueries/useBlackFridayStudentsReportQuery';
import { useUpdateBlackFridayStudentMutation } from '@application/queries/AdminReportQueries/useUpdateBlackFridayStudentMutation';
import {
  BLACK_FRIDAY_NOT_SET_DISPLAY,
  blackFridayStudentLabel,
  DEFAULT_BLACK_FRIDAY_STUDENT_FILTER,
  draftFromBlackFridayStudent,
  filterBlackFridayStudents,
  formatBlackFridayDate,
  formatBlackFridayStudentCount,
  isBlackFridayStudentDraftChanged,
  setBlackFridayStudentStartDate,
  setBlackFridayStudentStarted,
  toBlackFridayStudentUpdate,
  toLocalIsoDate,
} from '@domain/functions/blackFridayStudents';
import { useCallback, useMemo, useState } from 'react';

/** One student's row, as the report shows it with any edits not yet saved */
export interface BlackFridayStudentRow {
  studentId: number;
  /** Their name, or their email when the name is missing */
  name: string;
  email: string | null;
  /** The current lesson, or a dash when none is set */
  lessonName: string;
  /** "as of 11/3/2025" for the week the lesson was set, or null when unknown */
  lessonAsOf: string | null;
  started: boolean;
  /** `YYYY-MM-DD`, or '' when there is no date, ready for a date input */
  startDate: string;
  /** The date can only be changed while the box is ticked */
  isStartDateEditable: boolean;
  /** True when the box or date differs from what is saved */
  isChanged: boolean;
  isSaving: boolean;
  /** Why the last save of this row failed, until the next save or discard */
  saveError: string | null;
}

export interface UseBlackFridayStudentsReportResult {
  isLoading: boolean;
  isError: boolean;
  isSuccess: boolean;
  filter: BlackFridayStudentFilter;
  setFilter: (filter: BlackFridayStudentFilter) => void;
  /** The students that match the filter, in the order the report gave them */
  rows: BlackFridayStudentRow[];
  /** How many students the report returned before filtering */
  totalCount: number;
  /** "12 students", or "3 of 12 students" while a filter hides some */
  countLabel: string;
  setStarted: (studentId: number, started: boolean) => void;
  setStartDate: (studentId: number, startDate: string) => void;
  save: (studentId: number) => Promise<void>;
  discard: (studentId: number) => void;
}

const NO_STUDENTS: BlackFridayStudent[] = [];

function saveFailureMessage(name: string, reason: string): string {
  return `Could not save ${name}: ${reason}`;
}

export function useBlackFridayStudentsReport(): UseBlackFridayStudentsReportResult {
  const { blackFridayStudentsReportQuery } =
    useBlackFridayStudentsReportQuery();
  const { updateBlackFridayStudentMutation } =
    useUpdateBlackFridayStudentMutation();
  const { data, isLoading, isError, isSuccess } =
    blackFridayStudentsReportQuery;
  const { mutateAsync: updateStudent } = updateBlackFridayStudentMutation;

  const [filter, setFilter] = useState<BlackFridayStudentFilter>(
    DEFAULT_BLACK_FRIDAY_STUDENT_FILTER,
  );
  /** Edits not yet saved, by student. A student with no entry shows as saved. */
  const [drafts, setDrafts] = useState<
    ReadonlyMap<number, BlackFridayStudentDraft>
  >(() => new Map());
  const [savingIds, setSavingIds] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const [saveErrors, setSaveErrors] = useState<ReadonlyMap<number, string>>(
    () => new Map(),
  );

  const students = data ?? NO_STUDENTS;
  const studentsById = useMemo(
    () => new Map(students.map((student) => [student.studentId, student])),
    [students],
  );
  // The filter looks at what is saved, so a row does not leave the list
  // while it is being edited
  const visibleStudents = useMemo(
    () => filterBlackFridayStudents(students, filter),
    [students, filter],
  );

  const rows = useMemo(
    () =>
      visibleStudents.map((student): BlackFridayStudentRow => {
        const draft =
          drafts.get(student.studentId) ?? draftFromBlackFridayStudent(student);
        return {
          studentId: student.studentId,
          name: blackFridayStudentLabel(student),
          email: student.email,
          lessonName: student.currentLessonName ?? BLACK_FRIDAY_NOT_SET_DISPLAY,
          lessonAsOf:
            student.currentLessonName !== null &&
            student.currentLessonWeekStarts !== null
              ? `as of ${formatBlackFridayDate(student.currentLessonWeekStarts)}`
              : null,
          started: draft.conversationGroupStarted,
          startDate: draft.conversationGroupStartDate,
          isStartDateEditable: draft.conversationGroupStarted,
          isChanged: isBlackFridayStudentDraftChanged(student, draft),
          isSaving: savingIds.has(student.studentId),
          saveError: saveErrors.get(student.studentId) ?? null,
        };
      }),
    [visibleStudents, drafts, savingIds, saveErrors],
  );

  const editDraft = useCallback(
    (
      studentId: number,
      change: (draft: BlackFridayStudentDraft) => BlackFridayStudentDraft,
    ) => {
      const student = studentsById.get(studentId);
      if (!student) return;
      setDrafts((previous) => {
        const current =
          previous.get(studentId) ?? draftFromBlackFridayStudent(student);
        return new Map(previous).set(studentId, change(current));
      });
    },
    [studentsById],
  );

  const setStarted = useCallback(
    (studentId: number, started: boolean) => {
      const today = toLocalIsoDate(new Date());
      editDraft(studentId, (draft) =>
        setBlackFridayStudentStarted(draft, started, today),
      );
    },
    [editDraft],
  );

  const setStartDate = useCallback(
    (studentId: number, startDate: string) =>
      editDraft(studentId, (draft) =>
        setBlackFridayStudentStartDate(draft, startDate),
      ),
    [editDraft],
  );

  const clearEdits = useCallback((studentId: number) => {
    setDrafts((previous) => {
      if (!previous.has(studentId)) return previous;
      const next = new Map(previous);
      next.delete(studentId);
      return next;
    });
    setSaveErrors((previous) => {
      if (!previous.has(studentId)) return previous;
      const next = new Map(previous);
      next.delete(studentId);
      return next;
    });
  }, []);

  const save = useCallback(
    async (studentId: number): Promise<void> => {
      const student = studentsById.get(studentId);
      const draft = drafts.get(studentId);
      if (!student || !draft) return;

      setSaveErrors((previous) => {
        if (!previous.has(studentId)) return previous;
        const next = new Map(previous);
        next.delete(studentId);
        return next;
      });
      setSavingIds((previous) => new Set(previous).add(studentId));
      try {
        await updateStudent(toBlackFridayStudentUpdate(studentId, draft));
        clearEdits(studentId);
      } catch (error) {
        const reason =
          error instanceof Error && error.message !== ''
            ? error.message
            : 'Try again.';
        setSaveErrors((previous) =>
          new Map(previous).set(
            studentId,
            saveFailureMessage(blackFridayStudentLabel(student), reason),
          ),
        );
      } finally {
        setSavingIds((previous) => {
          const next = new Set(previous);
          next.delete(studentId);
          return next;
        });
      }
    },
    [studentsById, drafts, updateStudent, clearEdits],
  );

  return {
    isLoading,
    isError,
    isSuccess,
    filter,
    setFilter,
    rows,
    totalCount: students.length,
    countLabel: formatBlackFridayStudentCount(rows.length, students.length),
    setStarted,
    setStartDate,
    save,
    discard: clearEdits,
  };
}
