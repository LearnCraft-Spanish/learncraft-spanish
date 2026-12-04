import { useAuthAdapter } from '@application/adapters/authAdapter';
import { useQuizSessionFlusher } from '@application/units/quizSession/useQuizSessionFlusher';
import { useQuizSessionGate } from '@application/units/quizSession/useQuizSessionGate';
import { useEffect, useRef } from 'react';

/**
 * App-wide upkeep of the Quiz Session cache. For a Student or Limited Student
 * using the app as themselves:
 *
 * - Once the user is authenticated, sessions left over from earlier visits
 *   (a closed tab, a failed send) are sent once.
 * - Whenever the page is hidden or closed (`visibilitychange` to hidden,
 *   `pagehide`) the cache is sent again, which covers a quiz left open
 *   mid-way. The request is a normal one, not a keepalive request: it may be
 *   cut off if the page is torn down at once, and then the session is still
 *   cached and goes out on the next load.
 */
export function useFlushQuizSessionsOnLoad(): void {
  const { isAuthenticated } = useAuthAdapter();
  const { userRecordId, studentRole } = useQuizSessionGate();
  const { flush } = useQuizSessionFlusher();

  const isEligible =
    isAuthenticated && userRecordId !== null && studentRole !== null;

  // One attempt per user per page load.
  const flushedForUserRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isEligible || flushedForUserRef.current === userRecordId) {
      return;
    }
    flushedForUserRef.current = userRecordId;
    void flush();
  }, [isEligible, userRecordId, flush]);

  useEffect(() => {
    if (!isEligible) {
      return;
    }
    const onPageHide = (): void => {
      void flush();
    };
    const onVisibilityChange = (): void => {
      if (document.visibilityState === 'hidden') {
        void flush();
      }
    };
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [isEligible, flush]);
}
