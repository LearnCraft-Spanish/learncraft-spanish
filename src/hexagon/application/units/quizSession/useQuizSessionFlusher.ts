import { useErrorReportingAdapter } from '@application/adapters/errorReportingAdapter';
import { useQuizSessionsMutation } from '@application/queries/useQuizSessionsMutation';
import { flushStateFor } from '@application/units/quizSession/quizSessionFlushState';
import { useQuizSessionCache } from '@application/units/quizSession/useQuizSessionCache';
import { useQuizSessionGate } from '@application/units/quizSession/useQuizSessionGate';
import {
  applyQuizSessionBatchResult,
  chunkQuizSessions,
  parseQuizSessionBatchResult,
  triageCachedQuizSessions,
} from '@domain/quizSession/quizSessionCache';
import { isQuizSessionClientError } from '@domain/quizSession/quizSessionRequestFailure';
import { useCallback, useRef } from 'react';

const FEATURE = 'quizSession';

export interface UseQuizSessionFlusherReturn {
  /**
   * Sends every cached Quiz Session the API has not confirmed yet. Safe to
   * call at any time and as often as needed: it never throws, never shows
   * anything to the student, and a call made while another is running makes
   * that one go around again instead of sending twice at once. That holds
   * across every hook that flushes, not just this instance. After the API
   * refuses a request (4xx) it does nothing for the rest of the page load.
   */
  flush: () => Promise<void>;
}

/**
 * Sends the Quiz Session cache to the API.
 *
 * - Old (over 30 days) and invalid sessions are dropped without being sent,
 *   and each is reported.
 * - Sessions go in batches of at most 50.
 * - A session leaves the cache only when the API confirms it in `saved`, or
 *   rejects it in `rejected` (reported, never retried).
 * - A failed request is reported and the sessions stay cached for the next
 *   attempt.
 */
export function useQuizSessionFlusher(): UseQuizSessionFlusherReturn {
  const { userRecordId, studentRole } = useQuizSessionGate();
  const cache = useQuizSessionCache(userRecordId);
  const { saveQuizSessions } = useQuizSessionsMutation();
  const errorReporting = useErrorReportingAdapter();

  // `flush` is called from event listeners and unmount cleanups, so it reads
  // the latest dependencies from a ref and keeps one stable identity.
  const latest = useRef({
    allowed: userRecordId !== null && studentRole !== null,
    userRecordId,
    cache,
    saveQuizSessions,
    errorReporting,
  });
  latest.current = {
    allowed: userRecordId !== null && studentRole !== null,
    userRecordId,
    cache,
    saveQuizSessions,
    errorReporting,
  };

  const sendCachedSessions = useCallback(
    async (userRecordId: number): Promise<void> => {
      const { cache, saveQuizSessions, errorReporting } = latest.current;

      const triage = triageCachedQuizSessions(cache.readSessions(), new Date());
      for (const dropped of triage.expired) {
        errorReporting.reportWarning(
          'Dropped a Quiz Session older than 30 days',
          {
            feature: FEATURE,
            extra: { id: dropped.id, startedAt: dropped.startedAt },
          },
        );
      }
      for (const dropped of triage.invalid) {
        // A record that fails the contract would be rejected on every attempt,
        // so it is dropped here and reported, never sent.
        errorReporting.reportError(
          new Error(`Quiz Session failed validation: ${dropped.reason}`),
          {
            feature: FEATURE,
            extra: { id: dropped.id, reason: dropped.reason },
          },
        );
      }
      if (triage.expired.length > 0 || triage.invalid.length > 0) {
        cache.writeSessions(triage.toSend);
      }

      for (const batch of chunkQuizSessions(triage.toSend)) {
        let response: unknown;
        try {
          response = await saveQuizSessions(batch);
        } catch (error) {
          // The sessions stay cached for the next attempt.
          if (isQuizSessionClientError(error)) {
            // The API refused the request itself, so sending again cannot help:
            // stop for this page load, and say so once.
            flushStateFor(userRecordId).suspended = true;
            errorReporting.reportError(error, {
              feature: FEATURE,
              extra: {
                batchSize: batch.length,
                stoppedForThisPageLoad: true,
              },
            });
            return;
          }
          errorReporting.reportError(error, {
            feature: FEATURE,
            extra: { batchSize: batch.length },
          });
          return;
        }

        const result = parseQuizSessionBatchResult(response);
        if (!result) {
          errorReporting.reportError(
            new Error('Quiz Session API answered with an unexpected response'),
            { feature: FEATURE, extra: { batchSize: batch.length } },
          );
          return;
        }

        // Read the cache again: the student may have moved on while this
        // request was in flight.
        const { remaining, rejected } = applyQuizSessionBatchResult({
          cached: cache.readSessions(),
          sent: batch,
          result,
        });
        cache.writeSessions(remaining);
        for (const entry of rejected) {
          errorReporting.reportWarning('Quiz Session rejected by the API', {
            feature: FEATURE,
            extra: { id: entry.id, reason: entry.reason },
          });
        }
      }
    },
    [],
  );

  const flush = useCallback((): Promise<void> => {
    const { allowed, userRecordId } = latest.current;
    if (!allowed || userRecordId === null) {
      return Promise.resolve();
    }
    const state = flushStateFor(userRecordId);
    if (state.suspended) {
      return Promise.resolve();
    }
    if (state.running) {
      state.goAgain = true;
      return state.running;
    }
    const run = (async (): Promise<void> => {
      try {
        do {
          state.goAgain = false;
          await sendCachedSessions(userRecordId);
        } while (state.goAgain && !state.suspended);
      } catch (error) {
        // Recording must never get in the student's way.
        try {
          latest.current.errorReporting.reportError(error, {
            feature: FEATURE,
          });
        } catch {
          // Nothing left to do.
        }
      } finally {
        state.running = null;
      }
    })();
    state.running = run;
    return run;
  }, [sendCachedSessions]);

  return { flush };
}
