import {
  blackFridayLessonAsOf,
  blackFridayLessonDisplay,
  blackFridaySaveFailureMessage,
  blackFridayStudentLabel,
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
import { createMockBlackFridayStudent } from '@testing/factories/adminReportsFactory';
import { describe, expect, it } from 'vitest';

const notStarted = createMockBlackFridayStudent({
  studentId: 1,
  fullName: 'Ana Not Started',
  conversationGroupStarted: false,
  conversationGroupStartDate: null,
});
const startedWithDate = createMockBlackFridayStudent({
  studentId: 2,
  fullName: 'Beto Started',
  conversationGroupStarted: true,
  conversationGroupStartDate: '2026-01-15',
});
const startedNoDate = createMockBlackFridayStudent({
  studentId: 3,
  fullName: 'Cleo Started',
  conversationGroupStarted: true,
  conversationGroupStartDate: null,
});
const students = [notStarted, startedWithDate, startedNoDate];

describe('filterBlackFridayStudents', () => {
  it('keeps every student, in order, for All', () => {
    expect(filterBlackFridayStudents(students, 'all')).toEqual(students);
  });

  it('keeps only students who have not started for Not started', () => {
    expect(filterBlackFridayStudents(students, 'notStarted')).toEqual([
      notStarted,
    ]);
  });

  it('keeps only students who have started for Started, with or without a date', () => {
    expect(filterBlackFridayStudents(students, 'started')).toEqual([
      startedWithDate,
      startedNoDate,
    ]);
  });

  it('returns nothing when no student matches', () => {
    expect(filterBlackFridayStudents([notStarted], 'started')).toEqual([]);
  });

  it('does not change the list it was given', () => {
    const original = [...students];
    filterBlackFridayStudents(students, 'all').reverse();
    expect(students).toEqual(original);
  });
});

describe('draftFromBlackFridayStudent', () => {
  it('starts from the saved status, with no date as an empty string', () => {
    expect(draftFromBlackFridayStudent(notStarted)).toEqual({
      conversationGroupStarted: false,
      conversationGroupStartDate: '',
    });
    expect(draftFromBlackFridayStudent(startedWithDate)).toEqual({
      conversationGroupStarted: true,
      conversationGroupStartDate: '2026-01-15',
    });
  });
});

describe('setBlackFridayStudentStarted', () => {
  const unticked = draftFromBlackFridayStudent(notStarted);

  it('sets the date to today when ticked with no date', () => {
    expect(setBlackFridayStudentStarted(unticked, true, '2026-02-03')).toEqual({
      conversationGroupStarted: true,
      conversationGroupStartDate: '2026-02-03',
    });
  });

  it('keeps a date that is already there when ticked', () => {
    const draft = { ...unticked, conversationGroupStartDate: '2026-01-01' };
    expect(
      setBlackFridayStudentStarted(draft, true, '2026-02-03')
        .conversationGroupStartDate,
    ).toBe('2026-01-01');
  });

  it('clears the date when unticked', () => {
    const ticked = draftFromBlackFridayStudent(startedWithDate);
    expect(setBlackFridayStudentStarted(ticked, false, '2026-02-03')).toEqual({
      conversationGroupStarted: false,
      conversationGroupStartDate: '',
    });
  });
});

describe('setBlackFridayStudentStartDate', () => {
  it('changes the date while ticked', () => {
    const ticked = draftFromBlackFridayStudent(startedWithDate);
    expect(setBlackFridayStudentStartDate(ticked, '2026-03-04')).toEqual({
      conversationGroupStarted: true,
      conversationGroupStartDate: '2026-03-04',
    });
  });

  it('allows the date to be cleared while ticked', () => {
    const ticked = draftFromBlackFridayStudent(startedWithDate);
    expect(
      setBlackFridayStudentStartDate(ticked, '').conversationGroupStartDate,
    ).toBe('');
  });

  it('ignores the date while unticked', () => {
    const unticked = draftFromBlackFridayStudent(notStarted);
    expect(setBlackFridayStudentStartDate(unticked, '2026-03-04')).toBe(
      unticked,
    );
  });
});

describe('isBlackFridayStudentDraftChanged', () => {
  it('is false for the saved status', () => {
    expect(
      isBlackFridayStudentDraftChanged(
        startedWithDate,
        draftFromBlackFridayStudent(startedWithDate),
      ),
    ).toBe(false);
  });

  it('is true when the box or the date differs', () => {
    expect(
      isBlackFridayStudentDraftChanged(notStarted, {
        conversationGroupStarted: true,
        conversationGroupStartDate: '',
      }),
    ).toBe(true);
    expect(
      isBlackFridayStudentDraftChanged(startedWithDate, {
        conversationGroupStarted: true,
        conversationGroupStartDate: '2026-01-16',
      }),
    ).toBe(true);
  });

  it('treats a saved start with no date as unchanged', () => {
    expect(
      isBlackFridayStudentDraftChanged(
        startedNoDate,
        draftFromBlackFridayStudent(startedNoDate),
      ),
    ).toBe(false);
  });
});

describe('toBlackFridayStudentUpdate', () => {
  it('sends the date for a student who has started', () => {
    expect(
      toBlackFridayStudentUpdate(2, {
        conversationGroupStarted: true,
        conversationGroupStartDate: '2026-01-15',
      }),
    ).toEqual({
      studentId: 2,
      conversationGroupStarted: true,
      conversationGroupStartDate: '2026-01-15',
    });
  });

  it('sends a blank date as null', () => {
    expect(
      toBlackFridayStudentUpdate(3, {
        conversationGroupStarted: true,
        conversationGroupStartDate: '',
      }).conversationGroupStartDate,
    ).toBeNull();
  });

  it('never sends a date for a student who has not started', () => {
    expect(
      toBlackFridayStudentUpdate(1, {
        conversationGroupStarted: false,
        conversationGroupStartDate: '2026-01-15',
      }),
    ).toEqual({
      studentId: 1,
      conversationGroupStarted: false,
      conversationGroupStartDate: null,
    });
  });
});

describe('toLocalIsoDate', () => {
  it('uses the calendar date in the local time zone, padded', () => {
    expect(toLocalIsoDate(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
    expect(toLocalIsoDate(new Date(2026, 11, 31, 0, 1))).toBe('2026-12-31');
  });
});

describe('formatBlackFridayDate', () => {
  it('shows month/day/year without a time zone shift', () => {
    expect(formatBlackFridayDate('2026-01-05')).toBe('1/5/2026');
  });

  it('shows a dash for a missing or malformed date', () => {
    expect(formatBlackFridayDate(null)).toBe('—');
    expect(formatBlackFridayDate('')).toBe('—');
    expect(formatBlackFridayDate('Jan 5')).toBe('—');
  });
});

describe('blackFridayStudentLabel', () => {
  it('prefers the name, then the email, then the id', () => {
    expect(blackFridayStudentLabel(notStarted)).toBe('Ana Not Started');
    expect(
      blackFridayStudentLabel({
        ...notStarted,
        fullName: null,
        email: 'ana@example.test',
      }),
    ).toBe('ana@example.test');
    expect(
      blackFridayStudentLabel({ ...notStarted, fullName: ' ', email: null }),
    ).toBe('Student 1');
  });
});

describe('formatBlackFridayStudentCount', () => {
  it('shows the total when nothing is hidden', () => {
    expect(formatBlackFridayStudentCount(12, 12)).toBe('12 students');
    expect(formatBlackFridayStudentCount(1, 1)).toBe('1 student');
    expect(formatBlackFridayStudentCount(0, 0)).toBe('0 students');
  });

  it('shows how many of the total a filter leaves', () => {
    expect(formatBlackFridayStudentCount(3, 12)).toBe('3 of 12 students');
  });
});

describe('blackFridayLessonDisplay', () => {
  it('shows the lesson name', () => {
    expect(blackFridayLessonDisplay('Lesson 12')).toBe('Lesson 12');
  });

  it('shows a dash when there is no lesson', () => {
    expect(blackFridayLessonDisplay(null)).toBe('—');
  });
});

describe('blackFridayLessonAsOf', () => {
  it('shows the week the lesson was set, as month/day/year', () => {
    expect(blackFridayLessonAsOf('Lesson 12', '2026-01-04')).toBe(
      'as of 1/4/2026',
    );
  });

  it('shows nothing when there is no lesson or no week', () => {
    expect(blackFridayLessonAsOf(null, '2026-01-04')).toBeNull();
    expect(blackFridayLessonAsOf('Lesson 12', null)).toBeNull();
    expect(blackFridayLessonAsOf(null, null)).toBeNull();
  });
});

describe('blackFridaySaveFailureMessage', () => {
  it('names the student and gives the error message as the reason', () => {
    expect(
      blackFridaySaveFailureMessage(
        'Ana Not Started',
        new Error('Student is not on the Black Friday list'),
      ),
    ).toBe(
      'Could not save Ana Not Started: Student is not on the Black Friday list',
    );
  });

  it('asks to try again when the error gives no reason', () => {
    const expected = 'Could not save Ana: Try again.';

    const blank = Object.assign(new Error('placeholder'), { message: '' });
    expect(blackFridaySaveFailureMessage('Ana', blank)).toBe(expected);
    expect(blackFridaySaveFailureMessage('Ana', new Error('  '))).toBe(
      expected,
    );
    expect(blackFridaySaveFailureMessage('Ana', 'not an error')).toBe(expected);
  });
});
