import type { QuizSession } from '@learncraft-spanish/shared';
import { mockErrorReportingAdapter } from '@application/adapters/errorReportingAdapter.mock';
import { mockLocalStorageAdapter } from '@application/adapters/localStorageAdapter.mock';
import { mockUseQuizSessionsMutation } from '@application/queries/useQuizSessionsMutation.mock';
import { useQuizSessionFlusher } from '@application/units/quizSession/useQuizSessionFlusher';
import { createQuizSessionRequestFailure } from '@domain/quizSession/quizSessionRequestFailure';
import { renderHook } from '@testing-library/react';
import {
  createMockQuizSession,
  createMockQuizSessionList,
} from '@testing/factories/quizSessionFactory';
import { overrideAuthAndAppUser } from '@testing/utils/overrideAuthAndAppUser';
import { getAuthUserFromEmail } from 'mocks/data/serverlike/userTable';
import { beforeEach, describe, expect, it } from 'vitest';

const KEY = 'lcs-quiz-sessions:6';
const DAY_MS = 24 * 60 * 60 * 1000;

const saveQuizSessions = mockUseQuizSessionsMutation.saveQuizSessions;
const reportError = mockErrorReportingAdapter.reportError;
const reportWarning = mockErrorReportingAdapter.reportWarning;

function cached() {
  return mockLocalStorageAdapter.getItem<unknown[]>(KEY);
}

describe('useQuizSessionFlusher', () => {
  beforeEach(() => {
    overrideAuthAndAppUser(
      {
        authUser: getAuthUserFromEmail('student-lcsp@fake.not')!,
        isStudent: true,
      },
      { isOwnUser: true },
    );
  });

  it('sends the cached sessions and removes the ones the API confirms', async () => {
    const sessions = createMockQuizSessionList(2);
    mockLocalStorageAdapter.setItem(KEY, sessions);
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(saveQuizSessions).toHaveBeenCalledTimes(1);
    expect(saveQuizSessions).toHaveBeenCalledWith(sessions);
    expect(cached()).toEqual([]);
    expect(reportError).not.toHaveBeenCalled();
    expect(reportWarning).not.toHaveBeenCalled();
  });

  it('does not call the API when nothing is cached', async () => {
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(saveQuizSessions).not.toHaveBeenCalled();
  });

  it('keeps the sessions and reports to Sentry when the send fails', async () => {
    const sessions = createMockQuizSessionList(2);
    mockLocalStorageAdapter.setItem(KEY, sessions);
    const failure = new Error('Network Error');
    saveQuizSessions.mockRejectedValueOnce(failure);
    const { result } = renderHook(() => useQuizSessionFlusher());

    await expect(result.current.flush()).resolves.toBeUndefined();

    expect(cached()).toEqual(sessions);
    expect(reportError).toHaveBeenCalledWith(
      failure,
      expect.objectContaining({ feature: 'quizSession' }),
    );
  });

  it('sends the kept sessions again on the next attempt', async () => {
    const sessions = createMockQuizSessionList(1);
    mockLocalStorageAdapter.setItem(KEY, sessions);
    saveQuizSessions.mockRejectedValueOnce(new Error('offline'));
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();
    await result.current.flush();

    expect(saveQuizSessions).toHaveBeenCalledTimes(2);
    expect(cached()).toEqual([]);
  });

  it('keeps a session whose id does not come back in saved', async () => {
    const [first, second] = createMockQuizSessionList(2);
    mockLocalStorageAdapter.setItem(KEY, [first, second]);
    saveQuizSessions.mockResolvedValueOnce({ saved: [first.id], rejected: [] });
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(cached()).toEqual([second]);
  });

  it('keeps the sessions and reports when the API answers with something unexpected', async () => {
    const sessions = createMockQuizSessionList(1);
    mockLocalStorageAdapter.setItem(KEY, sessions);
    saveQuizSessions.mockResolvedValueOnce({ ok: true } as never);
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(cached()).toEqual(sessions);
    expect(reportError).toHaveBeenCalledTimes(1);
  });

  it('drops a rejected session from the cache and reports it to Sentry', async () => {
    const [good, bad] = createMockQuizSessionList(2);
    mockLocalStorageAdapter.setItem(KEY, [good, bad]);
    saveQuizSessions.mockResolvedValueOnce({
      saved: [good.id],
      rejected: [
        { id: bad.id, reason: 'furthestCardReached cannot exceed length' },
      ],
    });
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(cached()).toEqual([]);
    expect(reportWarning).toHaveBeenCalledTimes(1);
    expect(reportWarning).toHaveBeenCalledWith(
      expect.stringContaining('rejected'),
      {
        feature: 'quizSession',
        extra: {
          id: bad.id,
          reason: 'furthestCardReached cannot exceed length',
        },
      },
    );
  });

  it('drops a session older than 30 days without sending it, and reports it', async () => {
    const [fresh, stale] = [
      createMockQuizSession(),
      createMockQuizSession({
        id: '11111111-1111-4111-8111-111111111111',
        startedAt: new Date(Date.now() - 31 * DAY_MS).toISOString(),
      }),
    ];
    mockLocalStorageAdapter.setItem(KEY, [stale, fresh]);
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(saveQuizSessions).toHaveBeenCalledWith([fresh]);
    expect(cached()).toEqual([]);
    expect(reportWarning).toHaveBeenCalledWith(
      expect.stringContaining('30 days'),
      {
        feature: 'quizSession',
        extra: { id: stale.id, startedAt: stale.startedAt },
      },
    );
  });

  it('sends a session that is 29 days old', async () => {
    const recent = createMockQuizSession({
      startedAt: new Date(Date.now() - 29 * DAY_MS).toISOString(),
    });
    mockLocalStorageAdapter.setItem(KEY, [recent]);
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(saveQuizSessions).toHaveBeenCalledWith([recent]);
    expect(reportWarning).not.toHaveBeenCalled();
  });

  it('drops a session that fails the shared schema without sending it, and reports it', async () => {
    const good = createMockQuizSession();
    const broken = createMockQuizSession({
      id: '22222222-2222-4222-8222-222222222222',
      format: 'audio',
      audioMode: null,
    });
    mockLocalStorageAdapter.setItem(KEY, [broken, good]);
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(saveQuizSessions).toHaveBeenCalledWith([good]);
    expect(cached()).toEqual([]);
    expect(reportError).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining('audioMode'),
      }),
      expect.objectContaining({
        feature: 'quizSession',
        extra: expect.objectContaining({ id: broken.id }),
      }),
    );
  });

  it('sends more than 50 sessions in batches of at most 50', async () => {
    mockLocalStorageAdapter.setItem(KEY, createMockQuizSessionList(120));
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(saveQuizSessions.mock.calls.map(([batch]) => batch.length)).toEqual([
      50, 50, 20,
    ]);
    expect(cached()).toEqual([]);
  });

  it('stops after a failed batch and keeps the rest cached', async () => {
    mockLocalStorageAdapter.setItem(KEY, createMockQuizSessionList(120));
    saveQuizSessions.mockRejectedValueOnce(new Error('offline'));
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(saveQuizSessions).toHaveBeenCalledTimes(1);
    expect(cached()).toHaveLength(120);
  });

  it('keeps newer progress the student made while the request was in flight', async () => {
    const session = createMockQuizSession();
    mockLocalStorageAdapter.setItem(KEY, [session]);
    const moved = { ...session, furthestCardReached: 12 };
    saveQuizSessions.mockImplementationOnce(async (batch: QuizSession[]) => {
      mockLocalStorageAdapter.setItem(KEY, [moved]);
      return { saved: batch.map((entry) => entry.id), rejected: [] };
    });
    const { result } = renderHook(() => useQuizSessionFlusher());

    await result.current.flush();

    expect(cached()).toEqual([moved]);
  });

  it('does not send twice at once: a call made mid-flight makes the send go around again', async () => {
    const session = createMockQuizSession();
    mockLocalStorageAdapter.setItem(KEY, [session]);
    let finishFirst: () => void = () => {};
    saveQuizSessions.mockImplementationOnce(
      (batch: QuizSession[]) =>
        new Promise((resolve) => {
          finishFirst = () =>
            resolve({ saved: batch.map((entry) => entry.id), rejected: [] });
        }),
    );
    const { result } = renderHook(() => useQuizSessionFlusher());

    const first = result.current.flush();
    const second = result.current.flush();
    expect(saveQuizSessions).toHaveBeenCalledTimes(1);

    finishFirst();
    await Promise.all([first, second]);

    // the first confirmed it, so the second pass finds nothing to send
    expect(saveQuizSessions).toHaveBeenCalledTimes(1);
    expect(cached()).toEqual([]);
  });

  it('never throws, even when everything fails', async () => {
    mockLocalStorageAdapter.setItem(KEY, createMockQuizSessionList(1));
    saveQuizSessions.mockImplementation(() => {
      throw new Error('synchronous failure');
    });
    reportError.mockImplementation(() => {
      throw new Error('Sentry is down');
    });
    const { result } = renderHook(() => useQuizSessionFlusher());

    await expect(result.current.flush()).resolves.toBeUndefined();
  });

  describe('one send at a time for the whole app', () => {
    it('does not send twice at once when two hooks flush the same cache', async () => {
      const session = createMockQuizSession();
      mockLocalStorageAdapter.setItem(KEY, [session]);
      let finish: () => void = () => {};
      saveQuizSessions.mockImplementationOnce(
        (batch: QuizSession[]) =>
          new Promise((resolve) => {
            finish = () =>
              resolve({ saved: batch.map((entry) => entry.id), rejected: [] });
          }),
      );
      const appFlusher = renderHook(() => useQuizSessionFlusher());
      const quizFlusher = renderHook(() => useQuizSessionFlusher());

      const first = appFlusher.result.current.flush();
      const second = quizFlusher.result.current.flush();
      finish();
      await Promise.all([first, second]);

      expect(saveQuizSessions).toHaveBeenCalledTimes(1);
      expect(cached()).toEqual([]);
    });
  });

  describe('after the API refuses a request', () => {
    it.each([400, 401, 403, 422])(
      'stops sending for the rest of the page load after a %i, and reports once',
      async (status) => {
        mockLocalStorageAdapter.setItem(KEY, [createMockQuizSession()]);
        saveQuizSessions.mockRejectedValue(
          createQuizSessionRequestFailure('refused', status),
        );
        const first = renderHook(() => useQuizSessionFlusher());
        const second = renderHook(() => useQuizSessionFlusher());

        await first.result.current.flush();
        await second.result.current.flush();
        await first.result.current.flush();

        expect(saveQuizSessions).toHaveBeenCalledTimes(1);
        expect(reportError).toHaveBeenCalledTimes(1);
        expect(cached()).toHaveLength(1);
      },
    );

    it.each([500, 503, null])(
      'keeps trying after a failure that is not a 4xx (%s)',
      async (status) => {
        mockLocalStorageAdapter.setItem(KEY, [createMockQuizSession()]);
        saveQuizSessions.mockRejectedValue(
          createQuizSessionRequestFailure('down', status),
        );
        const { result } = renderHook(() => useQuizSessionFlusher());

        await result.current.flush();
        await result.current.flush();

        expect(saveQuizSessions).toHaveBeenCalledTimes(2);
      },
    );
  });

  describe('who is sent', () => {
    it('sends nothing for a Free User', async () => {
      overrideAuthAndAppUser(
        { authUser: getAuthUserFromEmail('none-role@fake.not')! },
        { isOwnUser: true },
      );
      mockLocalStorageAdapter.setItem(
        'lcs-quiz-sessions:3',
        createMockQuizSessionList(1),
      );
      const { result } = renderHook(() => useQuizSessionFlusher());

      await result.current.flush();

      expect(saveQuizSessions).not.toHaveBeenCalled();
    });

    it('sends nothing for a coach or admin using the app as another student', async () => {
      overrideAuthAndAppUser(
        {
          authUser: getAuthUserFromEmail('admin-empty-role@fake.not')!,
          isAdmin: true,
        },
        { isOwnUser: false },
      );
      mockLocalStorageAdapter.setItem(KEY, createMockQuizSessionList(1));
      const { result } = renderHook(() => useQuizSessionFlusher());

      await result.current.flush();

      expect(saveQuizSessions).not.toHaveBeenCalled();
    });

    it('sends only the logged-in user’s own cache', async () => {
      const mine = createMockQuizSessionList(1);
      mockLocalStorageAdapter.setItem(KEY, mine);
      mockLocalStorageAdapter.setItem(
        'lcs-quiz-sessions:7',
        createMockQuizSessionList(3),
      );
      const { result } = renderHook(() => useQuizSessionFlusher());

      await result.current.flush();

      expect(saveQuizSessions).toHaveBeenCalledWith(mine);
      expect(
        mockLocalStorageAdapter.getItem('lcs-quiz-sessions:7'),
      ).toHaveLength(3);
    });
  });
});
