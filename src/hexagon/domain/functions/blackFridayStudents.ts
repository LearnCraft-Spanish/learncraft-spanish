import type { BlackFridayStudent } from '@learncraft-spanish/shared';

/** Which Black Friday students the report shows, by Conversation Group status */
export type BlackFridayStudentFilter = 'all' | 'notStarted' | 'started';

export const DEFAULT_BLACK_FRIDAY_STUDENT_FILTER: BlackFridayStudentFilter =
  'all';

export const BLACK_FRIDAY_STUDENT_FILTER_OPTIONS: readonly {
  filter: BlackFridayStudentFilter;
  label: string;
}[] = [
  { filter: 'all', label: 'All' },
  { filter: 'notStarted', label: 'Not started' },
  { filter: 'started', label: 'Started' },
];

/** What the report shows for a missing lesson or date */
export const BLACK_FRIDAY_NOT_SET_DISPLAY = '—';

/**
 * Students that match the filter, in the order given. The report returns
 * every student, so the filter runs here.
 */
export function filterBlackFridayStudents(
  students: readonly BlackFridayStudent[],
  filter: BlackFridayStudentFilter,
): BlackFridayStudent[] {
  switch (filter) {
    case 'started':
      return students.filter((student) => student.conversationGroupStarted);
    case 'notStarted':
      return students.filter((student) => !student.conversationGroupStarted);
    case 'all':
      return [...students];
  }
}

/**
 * One student's Conversation Group status as the admin is editing it.
 * The start date is a `YYYY-MM-DD` string, or '' when there is none, so it
 * can sit in a date input as it is.
 */
export interface BlackFridayStudentDraft {
  conversationGroupStarted: boolean;
  conversationGroupStartDate: string;
}

/** What the API takes to save one student's Conversation Group status */
export interface BlackFridayStudentUpdate {
  studentId: number;
  conversationGroupStarted: boolean;
  conversationGroupStartDate: string | null;
}

/** The student's saved status, as the starting point for editing */
export function draftFromBlackFridayStudent(
  student: BlackFridayStudent,
): BlackFridayStudentDraft {
  return {
    conversationGroupStarted: student.conversationGroupStarted,
    conversationGroupStartDate: student.conversationGroupStartDate ?? '',
  };
}

/** `YYYY-MM-DD` for the given moment, on the calendar of the admin's own time zone */
export function toLocalIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Ticking the box with no date sets the date to `today`; a date already
 * there stays. Unticking clears the date, because the API rejects a date
 * on a student who has not started.
 */
export function setBlackFridayStudentStarted(
  draft: BlackFridayStudentDraft,
  started: boolean,
  today: string,
): BlackFridayStudentDraft {
  if (!started) {
    return { conversationGroupStarted: false, conversationGroupStartDate: '' };
  }
  return {
    conversationGroupStarted: true,
    conversationGroupStartDate: draft.conversationGroupStartDate || today,
  };
}

/** The date only changes while the box is ticked */
export function setBlackFridayStudentStartDate(
  draft: BlackFridayStudentDraft,
  startDate: string,
): BlackFridayStudentDraft {
  if (!draft.conversationGroupStarted) {
    return draft;
  }
  return { ...draft, conversationGroupStartDate: startDate };
}

export function isBlackFridayStudentDraftChanged(
  student: BlackFridayStudent,
  draft: BlackFridayStudentDraft,
): boolean {
  const saved = draftFromBlackFridayStudent(student);
  return (
    saved.conversationGroupStarted !== draft.conversationGroupStarted ||
    saved.conversationGroupStartDate !== draft.conversationGroupStartDate
  );
}

/** The request that saves the draft. A blank date is sent as null. */
export function toBlackFridayStudentUpdate(
  studentId: number,
  draft: BlackFridayStudentDraft,
): BlackFridayStudentUpdate {
  return {
    studentId,
    conversationGroupStarted: draft.conversationGroupStarted,
    conversationGroupStartDate:
      draft.conversationGroupStarted && draft.conversationGroupStartDate !== ''
        ? draft.conversationGroupStartDate
        : null,
  };
}

/**
 * A `YYYY-MM-DD` date as month/day/year, read from the string itself so a US
 * time zone cannot shift it back a day. Anything else shows as not set.
 */
export function formatBlackFridayDate(value: string | null): string {
  if (value === null || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return BLACK_FRIDAY_NOT_SET_DISPLAY;
  }
  const [year, month, day] = value.split('-');
  return `${Number(month)}/${Number(day)}/${year}`;
}

/** The student's name, or their email when the name is missing */
export function blackFridayStudentLabel(student: BlackFridayStudent): string {
  return (
    student.fullName?.trim() ||
    student.email?.trim() ||
    `Student ${student.studentId}`
  );
}

/** "12 students", or "3 of 12 students" while a filter hides some */
export function formatBlackFridayStudentCount(
  visible: number,
  total: number,
): string {
  if (visible === total) {
    return `${total} student${total === 1 ? '' : 's'}`;
  }
  return `${visible} of ${total} students`;
}

/** The student's current lesson, or a dash when none is set */
export function blackFridayLessonDisplay(lessonName: string | null): string {
  return lessonName ?? BLACK_FRIDAY_NOT_SET_DISPLAY;
}

/**
 * "as of 1/4/2026", for the week the current lesson was set. Null when there
 * is no lesson or no week, so nothing is shown next to a dash.
 */
export function blackFridayLessonAsOf(
  lessonName: string | null,
  weekStarts: string | null,
): string | null {
  if (lessonName === null || weekStarts === null) {
    return null;
  }
  return `as of ${formatBlackFridayDate(weekStarts)}`;
}

/**
 * What shows under a row when its save fails: the student, then the reason
 * the error gives, or "Try again." when it gives none.
 */
export function blackFridaySaveFailureMessage(
  studentLabel: string,
  error: unknown,
): string {
  const reason =
    error instanceof Error && error.message.trim() !== ''
      ? error.message
      : 'Try again.';
  return `Could not save ${studentLabel}: ${reason}`;
}
