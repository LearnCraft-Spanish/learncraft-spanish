import type { UseQuizSessionRecorderProps } from '@application/units/quizSession/useQuizSessionRecorder';
import type { QuizSession } from '@learncraft-spanish/shared';
import { mockErrorReportingAdapter } from '@application/adapters/errorReportingAdapter.mock';
import { mockLocalStorageAdapter } from '@application/adapters/localStorageAdapter.mock';
import { mockUseQuizSessionsMutation } from '@application/queries/useQuizSessionsMutation.mock';
import { useFlushQuizSessionsOnLoad } from '@application/units/quizSession/useFlushQuizSessionsOnLoad';
import { useQuizSessionRecorder } from '@application/units/quizSession/useQuizSessionRecorder';
import {
  describeCustomQuiz,
  describeOfficialQuiz,
} from '@domain/quizSession/quizSessionDescriptor';
import { act, renderHook, waitFor } from '@testing-library/react';
import { overrideAuthAndAppUser } from '@testing/utils/overrideAuthAndAppUser';
import { getAuthUserFromEmail } from 'mocks/data/serverlike/userTable';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const KEY = 'lcs-quiz-sessions:6';
const UUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const saveQuizSessions = mockUseQuizSessionsMutation.saveQuizSessions;
const reportError = mockErrorReportingAdapter.reportError;

const customText = describeCustomQuiz({
  audioQuizType: null,
  lessonRange: { courseId: 2, fromLesson: 1, toLesson: 10 },
  targetFilters: { skillTagKeys: [], filterPreset: 'None' },
});

const startProps: UseQuizSessionRecorderProps = {
  recording: customText,
  length: 20,
  cardNumber: 1,
  isComplete: false,
};

function cached(): QuizSession[] {
  return mockLocalStorageAdapter.getItem<QuizSession[]>(KEY) ?? [];
}

function renderRecorder(props: UseQuizSessionRecorderProps = startProps) {
  return renderHook((hookProps) => useQuizSessionRecorder(hookProps), {
    initialProps: props,
  });
}

function signInAs(
  email: Parameters<typeof getAuthUserFromEmail>[0],
  roles: { isStudent?: boolean; isLimited?: boolean; isAdmin?: boolean } = {
    isStudent: true,
  },
  isOwnUser = true,
) {
  overrideAuthAndAppUser(
    { authUser: getAuthUserFromEmail(email)!, ...roles },
    { isOwnUser },
  );
}

describe('useQuizSessionRecorder', () => {
  beforeEach(() => {
    signInAs('student-lcsp@fake.not');
  });

  describe('starting a session', () => {
    it('caches a session when the quiz starts, with a new UUID and the start time in UTC', () => {
      const before = Date.now();

      renderRecorder();

      const [session] = cached();
      expect(cached()).toHaveLength(1);
      expect(session.id).toMatch(UUID);
      expect(session.startedAt).toMatch(/Z$/);
      expect(Date.parse(session.startedAt)).toBeGreaterThanOrEqual(before);
      expect(Date.parse(session.startedAt)).toBeLessThanOrEqual(Date.now());
    });

    it('records what the quiz is, on card 1 and not completed', () => {
      renderRecorder();

      expect(cached()[0]).toMatchObject({
        source: 'custom',
        format: 'text',
        audioMode: null,
        reviewMode: 'regular',
        targeting: 'untargeted',
        length: 20,
        furthestCardReached: 1,
        completed: false,
        studentRole: 'student',
        officialQuizId: null,
        courseId: 2,
        fromLesson: 1,
        toLesson: 10,
        skillTagKeys: [],
        preset: null,
      });
    });

    it('records a Limited Student under the limited role', () => {
      signInAs('limited@fake.not', { isLimited: true });

      renderRecorder();

      expect(
        mockLocalStorageAdapter.getItem<QuizSession[]>(
          'lcs-quiz-sessions:4',
        )?.[0].studentRole,
      ).toBe('limited');
    });

    it('does not send anything while the quiz is just starting', () => {
      renderRecorder();

      expect(saveQuizSessions).not.toHaveBeenCalled();
    });

    it('starts only once the quiz has details to record', () => {
      const { rerender } = renderRecorder({
        ...startProps,
        recording: undefined,
      });
      expect(cached()).toEqual([]);

      rerender({
        ...startProps,
        recording: describeOfficialQuiz({ officialQuizId: 9 }),
        cardNumber: 3,
      });

      expect(cached()).toHaveLength(1);
      expect(cached()[0]).toMatchObject({
        source: 'official',
        officialQuizId: 9,
        furthestCardReached: 3,
      });
    });

    it('does not start for a quiz with no cards', () => {
      renderRecorder({ ...startProps, length: 0, cardNumber: 0 });

      expect(cached()).toEqual([]);
    });
  });

  describe('who is recorded', () => {
    it('records nothing for a Free User', () => {
      signInAs('none-role@fake.not', {});

      const { rerender, unmount } = renderRecorder();
      rerender({ ...startProps, cardNumber: 20, isComplete: true });
      unmount();

      expect(mockLocalStorageAdapter.setItem).not.toHaveBeenCalled();
      expect(saveQuizSessions).not.toHaveBeenCalled();
    });

    it('records nothing for a coach or admin using the app as a student', () => {
      signInAs('admin-empty-role@fake.not', { isAdmin: true }, false);

      const { rerender, unmount } = renderRecorder();
      rerender({ ...startProps, cardNumber: 20, isComplete: true });
      unmount();

      expect(mockLocalStorageAdapter.setItem).not.toHaveBeenCalled();
      expect(saveQuizSessions).not.toHaveBeenCalled();
    });

    it('sends nothing for them either, even when the quiz is left', () => {
      signInAs('none-role@fake.not', {});

      renderRecorder().unmount();

      expect(saveQuizSessions).not.toHaveBeenCalled();
    });
  });

  describe('progress', () => {
    it('moves furthestCardReached forward as the student advances', () => {
      const { rerender } = renderRecorder();

      rerender({ ...startProps, cardNumber: 4 });
      rerender({ ...startProps, cardNumber: 9 });

      expect(cached()[0].furthestCardReached).toBe(9);
    });

    it('never lowers furthestCardReached when the student goes back', () => {
      const { rerender } = renderRecorder();

      for (const cardNumber of [6, 9, 4, 1, 7]) {
        rerender({ ...startProps, cardNumber });
      }

      expect(cached()).toHaveLength(1);
      expect(cached()[0].furthestCardReached).toBe(9);
    });

    it('keeps one session for the whole sitting', () => {
      const { rerender } = renderRecorder();
      const { id } = cached()[0];

      rerender({ ...startProps, cardNumber: 5 });
      rerender({ ...startProps, cardNumber: 6 });

      expect(cached().map((session) => session.id)).toEqual([id]);
    });

    it('counts an audio quiz at the length left after bad audio is dropped', () => {
      const { rerender } = renderRecorder();

      rerender({ ...startProps, length: 18 });

      expect(cached()[0].length).toBe(18);
    });
  });

  describe('completing the quiz', () => {
    it('marks the session completed on the last card and sends it', async () => {
      const { rerender } = renderRecorder();
      const { id } = cached()[0];

      rerender({ ...startProps, cardNumber: 20, isComplete: true });

      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));
      expect(saveQuizSessions).toHaveBeenCalledWith([
        expect.objectContaining({
          id,
          completed: true,
          furthestCardReached: 20,
          length: 20,
        }),
      ]);
    });

    it('removes the session from the cache once the API confirms it', async () => {
      const { rerender } = renderRecorder();

      rerender({ ...startProps, cardNumber: 20, isComplete: true });

      await waitFor(() => expect(cached()).toEqual([]));
    });

    it('keeps the session cached and reports to Sentry when the send fails', async () => {
      saveQuizSessions.mockRejectedValue(new Error('Network Error'));
      const { rerender } = renderRecorder();

      rerender({ ...startProps, cardNumber: 20, isComplete: true });

      await waitFor(() => expect(reportError).toHaveBeenCalled());
      expect(cached()).toHaveLength(1);
      expect(cached()[0].completed).toBe(true);
    });
  });

  describe('leaving the quiz', () => {
    it('sends the session at its latest progress when the quiz unmounts', async () => {
      const { rerender, unmount } = renderRecorder();
      rerender({ ...startProps, cardNumber: 7 });
      const { id } = cached()[0];

      unmount();

      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));
      expect(saveQuizSessions).toHaveBeenCalledWith([
        expect.objectContaining({
          id,
          furthestCardReached: 7,
          completed: false,
        }),
      ]);
    });

    it('records card 1 for a quiz opened and left at once', async () => {
      renderRecorder().unmount();

      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));
      expect(saveQuizSessions).toHaveBeenCalledWith([
        expect.objectContaining({ furthestCardReached: 1, completed: false }),
      ]);
    });

    it('keeps the session cached when the send on unmount fails', async () => {
      saveQuizSessions.mockRejectedValue(new Error('offline'));

      renderRecorder().unmount();

      await waitFor(() => expect(reportError).toHaveBeenCalled());
      expect(cached()).toHaveLength(1);
    });

    it('does not send for a quiz that was never recorded', () => {
      renderRecorder({ ...startProps, recording: undefined }).unmount();

      expect(saveQuizSessions).not.toHaveBeenCalled();
    });
  });

  describe('sending part way through, as the page is hidden', () => {
    function renderRecorderWithPageHideFlush(props = startProps) {
      return renderHook(
        (hookProps: UseQuizSessionRecorderProps) => {
          useFlushQuizSessionsOnLoad();
          return useQuizSessionRecorder(hookProps);
        },
        { initialProps: props },
      );
    }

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

    it('drops the session from the cache once saved, re-caches it on further progress, and sends the final state at the end', async () => {
      const { rerender } = renderRecorderWithPageHideFlush();
      rerender({ ...startProps, cardNumber: 8 });
      const { id } = cached()[0];

      window.dispatchEvent(new Event('pagehide'));

      await waitFor(() => expect(cached()).toEqual([]));
      expect(saveQuizSessions).toHaveBeenCalledTimes(1);
      expect(saveQuizSessions).toHaveBeenLastCalledWith([
        expect.objectContaining({
          id,
          furthestCardReached: 8,
          completed: false,
        }),
      ]);

      rerender({ ...startProps, cardNumber: 9 });

      expect(cached()).toEqual([
        expect.objectContaining({ id, furthestCardReached: 9 }),
      ]);

      rerender({ ...startProps, cardNumber: 20, isComplete: true });

      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(2));
      expect(saveQuizSessions).toHaveBeenLastCalledWith([
        expect.objectContaining({
          id,
          furthestCardReached: 20,
          completed: true,
          length: 20,
        }),
      ]);
      await waitFor(() => expect(cached()).toEqual([]));
    });

    it('keeps the session cached when the mid-quiz send fails, and sends it later', async () => {
      saveQuizSessions.mockRejectedValueOnce(new Error('Network Error'));
      const { rerender } = renderRecorderWithPageHideFlush();
      rerender({ ...startProps, cardNumber: 8 });

      window.dispatchEvent(new Event('pagehide'));

      await waitFor(() => expect(reportError).toHaveBeenCalled());
      expect(cached()).toHaveLength(1);

      rerender({ ...startProps, cardNumber: 20, isComplete: true });

      await waitFor(() => expect(cached()).toEqual([]));
      expect(saveQuizSessions).toHaveBeenLastCalledWith([
        expect.objectContaining({ completed: true, furthestCardReached: 20 }),
      ]);
    });
  });

  describe('a different quiz handed to the same hook', () => {
    const officialOne = describeOfficialQuiz({ officialQuizId: 1 });
    const officialTwo = describeOfficialQuiz({ officialQuizId: 2 });

    it('sends the old session and starts a new one for the new quiz', async () => {
      const { rerender } = renderRecorder({
        ...startProps,
        recording: officialOne,
        length: 10,
        cardNumber: 4,
      });
      const [old] = cached();

      rerender({
        ...startProps,
        recording: officialTwo,
        length: 10,
        cardNumber: 1,
      });

      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));
      expect(saveQuizSessions).toHaveBeenCalledWith([
        expect.objectContaining({
          id: old.id,
          officialQuizId: 1,
          furthestCardReached: 4,
        }),
      ]);
      const sessions = cached();
      expect(sessions.some((session) => session.id === old.id)).toBe(false);
      expect(sessions).toEqual([
        expect.objectContaining({ officialQuizId: 2, furthestCardReached: 1 }),
      ]);
    });

    it('records the new quiz’s progress on the new session only', async () => {
      const { rerender } = renderRecorder({
        ...startProps,
        recording: officialOne,
        length: 10,
      });
      const [old] = cached();
      rerender({ ...startProps, recording: officialTwo, length: 10 });
      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));

      rerender({
        ...startProps,
        recording: officialTwo,
        length: 10,
        cardNumber: 6,
      });

      const mine = cached().filter((session) => session.id !== old.id);
      expect(mine).toEqual([
        expect.objectContaining({ officialQuizId: 2, furthestCardReached: 6 }),
      ]);
    });

    it('does not start over for an equal recording built as a new object', () => {
      const { rerender } = renderRecorder();
      const [first] = cached();

      rerender({
        ...startProps,
        recording: { ...customText },
        cardNumber: 3,
      });

      expect(cached()).toEqual([
        expect.objectContaining({ id: first.id, furthestCardReached: 3 }),
      ]);
      expect(saveQuizSessions).not.toHaveBeenCalled();
    });

    it('ends the session when the quiz stops being recorded, and starts a new one when it comes back', async () => {
      const { rerender } = renderRecorder();
      const [first] = cached();

      rerender({ ...startProps, recording: undefined });
      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));
      rerender({ ...startProps });

      const sessions = cached();
      expect(sessions).toHaveLength(1);
      expect(sessions[0].id).not.toBe(first.id);
    });
  });

  describe('restarting the quiz', () => {
    it('sends the finished session and starts a new one', async () => {
      const { result, rerender } = renderRecorder();
      rerender({ ...startProps, cardNumber: 20, isComplete: true });
      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));
      const finished = saveQuizSessions.mock.calls[0][0][0];

      act(() => result.current.restartSession());
      rerender({ ...startProps, cardNumber: 1, isComplete: false });

      const [fresh] = cached();
      expect(cached()).toHaveLength(1);
      expect(fresh.id).not.toBe(finished.id);
      expect(fresh.id).toMatch(UUID);
      expect(fresh).toMatchObject({
        furthestCardReached: 1,
        completed: false,
        source: 'custom',
        length: 20,
      });
    });

    it('sends a half-finished session when the student restarts mid-way', async () => {
      const { result, rerender } = renderRecorder();
      rerender({ ...startProps, cardNumber: 8 });
      const { id } = cached()[0];

      act(() => result.current.restartSession());
      rerender({ ...startProps, cardNumber: 1 });

      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));
      expect(saveQuizSessions).toHaveBeenCalledWith([
        expect.objectContaining({ id, furthestCardReached: 8 }),
      ]);
      // the new session was not sent while it sat on card 1
      expect(cached()).toHaveLength(1);
      expect(cached()[0].id).not.toBe(id);
    });

    it('keeps the new session when the restart comes while the old one is still being sent', async () => {
      let finish: () => void = () => {};
      saveQuizSessions.mockImplementationOnce(
        (batch: QuizSession[]) =>
          new Promise((resolve) => {
            finish = () =>
              resolve({ saved: batch.map((entry) => entry.id), rejected: [] });
          }),
      );
      const { result, rerender } = renderRecorder();
      const [finished] = cached();
      rerender({ ...startProps, cardNumber: 20, isComplete: true });
      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));

      act(() => result.current.restartSession());
      rerender({ ...startProps, cardNumber: 1, isComplete: false });
      finish();
      await waitFor(() =>
        expect(cached().some((s) => s.id === finished.id)).toBe(false),
      );

      rerender({ ...startProps, cardNumber: 2 });

      const [fresh] = cached();
      expect(cached()).toHaveLength(1);
      expect(fresh.id).not.toBe(finished.id);
      expect(fresh).toMatchObject({
        furthestCardReached: 2,
        completed: false,
      });
      const sentIds = saveQuizSessions.mock.calls.flatMap((call) =>
        call[0].map((session: QuizSession) => session.id),
      );
      expect(sentIds.filter((id: string) => id === finished.id)).toHaveLength(
        1,
      );
    });

    it('sends the new session in its turn when the restarted quiz is left', async () => {
      const { result, rerender, unmount } = renderRecorder();
      rerender({ ...startProps, cardNumber: 20, isComplete: true });
      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(1));
      act(() => result.current.restartSession());
      rerender({ ...startProps, cardNumber: 3, isComplete: false });
      const fresh = cached()[0];

      unmount();

      await waitFor(() => expect(saveQuizSessions).toHaveBeenCalledTimes(2));
      expect(saveQuizSessions.mock.calls[1][0]).toEqual([
        expect.objectContaining({ id: fresh.id, furthestCardReached: 3 }),
      ]);
    });

    it('does nothing when no session was being recorded', () => {
      signInAs('none-role@fake.not', {});
      const { result } = renderRecorder();

      act(() => result.current.restartSession());

      expect(mockLocalStorageAdapter.setItem).not.toHaveBeenCalled();
      expect(saveQuizSessions).not.toHaveBeenCalled();
    });
  });

  describe('a record that fails the shared contract', () => {
    const brokenAudio = {
      ...customText,
      format: 'audio' as const,
      audioMode: null,
    };

    it('is reported to Sentry and neither cached nor sent', () => {
      const { unmount } = renderRecorder({
        ...startProps,
        recording: brokenAudio,
      });

      expect(cached()).toEqual([]);
      expect(reportError).toHaveBeenCalledWith(
        expect.objectContaining({
          message: expect.stringContaining('audioMode'),
        }),
        expect.objectContaining({ feature: 'quizSession' }),
      );

      unmount();
      expect(saveQuizSessions).not.toHaveBeenCalled();
    });

    it('is reported once, not on every card', () => {
      const { rerender } = renderRecorder({
        ...startProps,
        recording: brokenAudio,
      });

      rerender({ ...startProps, recording: brokenAudio, cardNumber: 2 });
      rerender({ ...startProps, recording: brokenAudio, cardNumber: 3 });

      expect(reportError).toHaveBeenCalledTimes(1);
    });
  });

  describe('never getting in the student’s way', () => {
    it('does not throw when storage is full', () => {
      vi.mocked(mockLocalStorageAdapter.setItem).mockImplementation(() => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      });

      expect(() => renderRecorder()).not.toThrow();
    });

    it('does not throw when Sentry itself fails', () => {
      vi.mocked(mockLocalStorageAdapter.setItem).mockImplementation(() => {
        throw new Error('storage failure');
      });
      reportError.mockImplementation(() => {
        throw new Error('Sentry is down');
      });

      expect(() => renderRecorder()).not.toThrow();
    });
  });
});
