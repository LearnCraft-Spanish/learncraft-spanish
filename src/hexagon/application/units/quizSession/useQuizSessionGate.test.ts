import { useQuizSessionGate } from '@application/units/quizSession/useQuizSessionGate';
import { renderHook } from '@testing-library/react';
import { overrideAuthAndAppUser } from '@testing/utils/overrideAuthAndAppUser';
import { getAuthUserFromEmail } from 'mocks/data/serverlike/userTable';
import { describe, expect, it } from 'vitest';

describe('useQuizSessionGate', () => {
  it('lets a Student using the app as themselves be recorded', () => {
    overrideAuthAndAppUser(
      {
        authUser: getAuthUserFromEmail('student-lcsp@fake.not')!,
        isStudent: true,
      },
      { isOwnUser: true },
    );

    const { result } = renderHook(() => useQuizSessionGate());

    expect(result.current).toEqual({ userRecordId: 6, studentRole: 'student' });
  });

  it('lets a Limited Student using the app as themselves be recorded', () => {
    overrideAuthAndAppUser(
      {
        authUser: getAuthUserFromEmail('limited@fake.not')!,
        isLimited: true,
      },
      { isOwnUser: true },
    );

    const { result } = renderHook(() => useQuizSessionGate());

    expect(result.current).toEqual({ userRecordId: 4, studentRole: 'limited' });
  });

  it('does not record a Free User', () => {
    overrideAuthAndAppUser(
      { authUser: getAuthUserFromEmail('none-role@fake.not')! },
      { isOwnUser: true },
    );

    const { result } = renderHook(() => useQuizSessionGate());

    expect(result.current).toEqual({ userRecordId: null, studentRole: null });
  });

  it('does not record a coach or admin using the app as a student', () => {
    overrideAuthAndAppUser(
      {
        authUser: getAuthUserFromEmail('admin-empty-role@fake.not')!,
        isAdmin: true,
      },
      // the student being viewed is a Student, but not the logged-in person
      {
        appUser: {
          name: 'Student',
          emailAddress: 'student-lcsp@fake.not',
          recordId: 6,
          courseId: 2,
          lessonNumber: 3,
          studentRole: 'student',
          betaTester: false,
        },
        isOwnUser: false,
      },
    );

    const { result } = renderHook(() => useQuizSessionGate());

    expect(result.current).toEqual({ userRecordId: null, studentRole: null });
  });

  it('does not record before the student record has loaded', () => {
    overrideAuthAndAppUser(
      { authUser: getAuthUserFromEmail('student-lcsp@fake.not')! },
      { appUser: null, isOwnUser: true },
    );

    const { result } = renderHook(() => useQuizSessionGate());

    expect(result.current).toEqual({ userRecordId: null, studentRole: null });
  });
});
