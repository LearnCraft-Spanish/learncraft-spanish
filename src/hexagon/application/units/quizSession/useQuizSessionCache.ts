import type { QuizSession } from '@learncraft-spanish/shared';
import { LocalStorageAdapter } from '@application/adapters/localStorageAdapter';
import { quizSessionsCacheKey } from '@application/units/quizSession/constants';
import { useCallback } from 'react';

export interface UseQuizSessionCacheReturn {
  /**
   * Everything the cache holds, unchecked (storage may hold anything). Empty
   * when there is no user or storage cannot be read.
   */
  readSessions: () => unknown[];
  /** Replaces the whole cache. Never throws. */
  writeSessions: (sessions: QuizSession[]) => void;
  /** Adds the session, or replaces the cached one with the same id. */
  upsertSession: (session: QuizSession) => void;
  /** Removes the session with this id, if cached. */
  removeSession: (id: string) => void;
  /** Forgets everything cached for the user. Never throws. */
  clearSessions: () => void;
}

// The adapter holds no state, so one serves every hook and every render.
const storage = LocalStorageAdapter();

function hasId(entry: unknown, id: string): boolean {
  return (
    typeof entry === 'object' &&
    entry !== null &&
    'id' in entry &&
    entry.id === id
  );
}

/**
 * The on-device cache of Quiz Sessions the API has not confirmed yet, kept in
 * localStorage per user. Storage can be full, blocked or corrupt: none of
 * that ever surfaces, the cache simply behaves as empty or as not written.
 */
export function useQuizSessionCache(
  userRecordId: number | null,
): UseQuizSessionCacheReturn {
  const readSessions = useCallback((): unknown[] => {
    if (userRecordId === null) {
      return [];
    }
    try {
      const stored = storage.getItem<unknown>(
        quizSessionsCacheKey(userRecordId),
      );
      return Array.isArray(stored) ? (stored as unknown[]) : [];
    } catch {
      return [];
    }
  }, [userRecordId]);

  const writeSessions = useCallback(
    (sessions: QuizSession[]): void => {
      if (userRecordId === null) {
        return;
      }
      try {
        storage.setItem(quizSessionsCacheKey(userRecordId), sessions);
      } catch {
        // Storage full or blocked: the session is simply not kept.
      }
    },
    [userRecordId],
  );

  const upsertSession = useCallback(
    (session: QuizSession): void => {
      const others = readSessions().filter(
        (entry) => !hasId(entry, session.id),
      );
      // The others are written back as they are, so one odd entry never
      // costs the student a session that is fine.
      writeSessions([...(others as QuizSession[]), session]);
    },
    [readSessions, writeSessions],
  );

  const removeSession = useCallback(
    (id: string): void => {
      const cached = readSessions();
      if (cached.some((entry) => hasId(entry, id))) {
        writeSessions(
          cached.filter((entry) => !hasId(entry, id)) as QuizSession[],
        );
      }
    },
    [readSessions, writeSessions],
  );

  const clearSessions = useCallback((): void => {
    if (userRecordId === null) {
      return;
    }
    try {
      storage.removeItem(quizSessionsCacheKey(userRecordId));
    } catch {
      // Storage blocked: there is nothing more to do.
    }
  }, [userRecordId]);

  return {
    readSessions,
    writeSessions,
    upsertSession,
    removeSession,
    clearSessions,
  };
}
