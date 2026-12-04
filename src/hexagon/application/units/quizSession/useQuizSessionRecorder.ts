import type { QuizSessionDescriptor } from '@domain/quizSession/quizSession';
import type { QuizSession } from '@learncraft-spanish/shared';
import { useErrorReportingAdapter } from '@application/adapters/errorReportingAdapter';
import { useQuizSessionCache } from '@application/units/quizSession/useQuizSessionCache';
import { useQuizSessionFlusher } from '@application/units/quizSession/useQuizSessionFlusher';
import { useQuizSessionGate } from '@application/units/quizSession/useQuizSessionGate';
import {
  recordQuizProgress,
  startQuizSession,
  validateQuizSession,
} from '@domain/quizSession/quizSession';
import { useCallback, useEffect, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';

const FEATURE = 'quizSession';

export interface UseQuizSessionRecorderProps {
  /**
   * What this quiz is, snapshotted when it started. Undefined for a quiz that
   * is not recorded (or whose details are not known yet): nothing is recorded
   * until it is set.
   */
  recording: QuizSessionDescriptor | undefined;
  /** Cards in the quiz right now (audio: after bad-audio examples are dropped). */
  length: number;
  /** 1-based number of the card the student is on. */
  cardNumber: number;
  /** True while the student is on the end screen. */
  isComplete: boolean;
}

export interface UseQuizSessionRecorderReturn {
  /**
   * Ends the current Quiz Session and starts a new one. Call it when the
   * student restarts the quiz.
   */
  restartSession: () => void;
}

/**
 * Records one Quiz Session for the quiz this hook lives in.
 *
 * - The session starts when the quiz has cards (new id, `startedAt` now in UTC)
 *   and only for a Student or Limited Student using the app as themselves.
 * - Every change of progress is written to the on-device cache, so a
 *   session survives the tab closing.
 * - Completing the quiz, leaving it (unmount) and restarting it send the cache
 *   to the API. The page being hidden or closed is handled app-wide by
 *   `useFlushQuizSessionsOnLoad`.
 * - If the same hook instance is handed a different quiz (a different
 *   recording) without unmounting, such as an Official Quiz page moving from
 *   one quiz to the next, the old session is sent and a new one is started.
 * - A record that fails the shared contract is reported and never cached or
 *   sent.
 *
 * Nothing here ever throws, blocks or shows anything to the student.
 */
export function useQuizSessionRecorder({
  recording,
  length,
  cardNumber,
  isComplete,
}: UseQuizSessionRecorderProps): UseQuizSessionRecorderReturn {
  const { userRecordId, studentRole } = useQuizSessionGate();
  const cache = useQuizSessionCache(userRecordId);
  const { flush } = useQuizSessionFlusher();
  const errorReporting = useErrorReportingAdapter();

  const shouldRecord =
    recording !== undefined && studentRole !== null && length > 0;

  // The session being recorded, and whether it was given up on because it
  // failed validation (so one bug reports once, not on every card).
  const sessionRef = useRef<QuizSession | null>(null);
  const gaveUpRef = useRef(false);

  // Which quiz the session belongs to. A descriptor is plain data, so its
  // JSON is a stable identity even when a new object is built each render.
  const recordingKey = recording ? JSON.stringify(recording) : null;
  const sessionRecordingKeyRef = useRef<string | null>(null);

  // Handlers below run from effects and unmount cleanups, so they read the
  // latest values from a ref and keep stable identities.
  const latest = useRef({
    recording,
    studentRole,
    length,
    cardNumber,
    isComplete,
    cache,
    flush,
    errorReporting,
  });
  latest.current = {
    recording,
    studentRole,
    length,
    cardNumber,
    isComplete,
    cache,
    flush,
    errorReporting,
  };

  const safely = useCallback((action: () => void): void => {
    try {
      action();
    } catch (error) {
      // Recording must never get in the student's way.
      try {
        latest.current.errorReporting.reportError(error, { feature: FEATURE });
      } catch {
        // Nothing left to do.
      }
    }
  }, []);

  // Caches the session if it passes the shared contract, otherwise reports it
  // and gives up on it: a record that fails would be rejected on every send.
  const persist = useCallback((session: QuizSession): void => {
    const { cache, errorReporting } = latest.current;
    const validation = validateQuizSession(session);
    if (validation.valid) {
      cache.upsertSession(validation.session);
      return;
    }
    gaveUpRef.current = true;
    cache.removeSession(session.id);
    errorReporting.reportError(
      new Error(`Quiz Session failed validation: ${validation.reason}`),
      {
        feature: FEATURE,
        extra: { id: session.id, reason: validation.reason },
      },
    );
  }, []);

  // The quiz changed under this hook (or stopped being recorded): the old
  // session is over. It is sent, and the next effect starts a new one.
  useEffect(() => {
    if (sessionRef.current && sessionRecordingKeyRef.current !== recordingKey) {
      sessionRef.current = null;
      sessionRecordingKeyRef.current = null;
      gaveUpRef.current = false;
      void latest.current.flush();
    }
  }, [recordingKey]);

  // Starts a session if there is none, then applies the latest progress.
  useEffect(() => {
    if (!shouldRecord) {
      return;
    }
    safely(() => {
      const { recording, studentRole, length, cardNumber, isComplete } =
        latest.current;
      if (!recording || !studentRole || gaveUpRef.current) {
        return;
      }
      if (!sessionRef.current) {
        sessionRecordingKeyRef.current = recordingKey;
      }
      const before =
        sessionRef.current ??
        startQuizSession({
          descriptor: recording,
          id: uuidv4(),
          now: new Date(),
          studentRole,
          length,
        });
      const after = recordQuizProgress(before, {
        length,
        cardNumber,
        isComplete,
      });
      sessionRef.current = after;
      persist(after);
      if (after.completed && !before.completed) {
        void latest.current.flush();
      }
    });
  }, [
    shouldRecord,
    recordingKey,
    length,
    cardNumber,
    isComplete,
    safely,
    persist,
  ]);

  // Leaving the quiz, by exiting it or navigating away, sends the session.
  useEffect(() => {
    return () => {
      if (sessionRef.current) {
        void latest.current.flush();
      }
    };
  }, []);

  const restartSession = useCallback((): void => {
    safely(() => {
      const { recording, studentRole, length } = latest.current;
      const hadSession = sessionRef.current !== null;
      sessionRef.current = null;
      gaveUpRef.current = false;
      if (!hadSession || !recording || !studentRole || length < 1) {
        return;
      }
      // Send the finished session first: the cache is read before the new one
      // exists, so the new session is not sent while it is on card 1.
      void latest.current.flush();
      const fresh = startQuizSession({
        descriptor: recording,
        id: uuidv4(),
        now: new Date(),
        studentRole,
        length,
      });
      sessionRef.current = fresh;
      sessionRecordingKeyRef.current = recordingKey;
      persist(fresh);
    });
  }, [safely, persist, recordingKey]);

  return { restartSession };
}
