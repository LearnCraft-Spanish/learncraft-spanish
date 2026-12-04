import { mockErrorReportingAdapter } from '@application/adapters/errorReportingAdapter.mock';
import { mockLocalStorageAdapter } from '@application/adapters/localStorageAdapter.mock';
import { mockUseQuizSessionsMutation } from '@application/queries/useQuizSessionsMutation.mock';
import { useFlushQuizSessionsOnLoad } from '@application/units/quizSession/useFlushQuizSessionsOnLoad';
import { renderHook, waitFor } from '@testing-library/react';
import { createMockQuizSessionList } from '@testing/factories/quizSessionFactory';
import { overrideAuthAndAppUser } from '@testing/utils/overrideAuthAndAppUser';
import { getAuthUserFromEmail } from 'mocks/data/serverlike/userTable';
import { beforeEach, describe, expect, it } from 'vitest';

const KEY = 'lcs-quiz-sessions:6';
const saveQuizSessions = mockUseQuizSessionsMutation.saveQuizSessions;

// The load flush end to end: the real cache and flusher, only the API and
// Sentry mocked.
describe('leftover Quiz Sessions on load', () => {
  beforeEach(() => {
    overrideAuthAndAppUser(
      {
        authUser: getAuthUserFromEmail('student-lcsp@fake.not')!,
        isAuthenticated: true,
        isStudent: true,
      },
      { isOwnUser: true },
    );
  });

  it('sends sessions left in the cache by an earlier visit and clears the confirmed ones', async () => {
    const leftovers = createMockQuizSessionList(3);
    mockLocalStorageAdapter.setItem(KEY, leftovers);

    renderHook(() => useFlushQuizSessionsOnLoad());

    await waitFor(() =>
      expect(saveQuizSessions).toHaveBeenCalledWith(leftovers),
    );
    await waitFor(() =>
      expect(mockLocalStorageAdapter.getItem(KEY)).toEqual([]),
    );
  });

  it('keeps the leftovers when the send fails, and reports it', async () => {
    const leftovers = createMockQuizSessionList(2);
    mockLocalStorageAdapter.setItem(KEY, leftovers);
    saveQuizSessions.mockRejectedValueOnce(new Error('offline'));

    renderHook(() => useFlushQuizSessionsOnLoad());

    await waitFor(() =>
      expect(mockErrorReportingAdapter.reportError).toHaveBeenCalled(),
    );
    expect(mockLocalStorageAdapter.getItem(KEY)).toEqual(leftovers);
  });

  it('does not send leftovers for a user who is not authenticated yet', () => {
    overrideAuthAndAppUser(
      {
        authUser: getAuthUserFromEmail('student-lcsp@fake.not')!,
        isAuthenticated: false,
        isStudent: true,
      },
      { isOwnUser: true },
    );
    mockLocalStorageAdapter.setItem(KEY, createMockQuizSessionList(1));

    renderHook(() => useFlushQuizSessionsOnLoad());

    expect(saveQuizSessions).not.toHaveBeenCalled();
  });
});
