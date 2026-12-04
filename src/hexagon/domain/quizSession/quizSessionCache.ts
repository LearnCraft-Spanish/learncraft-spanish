import type {
  QuizSession,
  QuizSessionBatchResult,
} from '@learncraft-spanish/shared';
import {
  isQuizSessionExpired,
  validateQuizSession,
} from '@domain/quizSession/quizSession';
import {
  QUIZ_SESSION_BATCH_MAX,
  quizSessionBatchResultSchema,
} from '@learncraft-spanish/shared';

/**
 * Pure rules for the on-device cache of Quiz Sessions that the API has not
 * confirmed yet. Reading and writing the cache is the application layer's job.
 */

/** A cached entry that is dropped without being sent, with the reason why. */
export interface DroppedQuizSession {
  /** The entry's id when it has one. */
  id: string | null;
  reason: string;
}

export interface QuizSessionTriage {
  /** Valid, recent sessions: the ones to send. */
  toSend: QuizSession[];
  /** Sessions started more than 30 days ago. */
  expired: (DroppedQuizSession & { startedAt: string })[];
  /** Entries that fail the shared `quizSessionSchema`. */
  invalid: DroppedQuizSession[];
}

function idOf(entry: unknown): string | null {
  if (typeof entry === 'object' && entry !== null && 'id' in entry) {
    return typeof entry.id === 'string' ? entry.id : null;
  }
  return null;
}

function startedAtOf(entry: unknown): unknown {
  if (typeof entry === 'object' && entry !== null && 'startedAt' in entry) {
    return entry.startedAt;
  }
  return undefined;
}

/**
 * Sorts what the cache holds into what to send and what to drop. A cache that
 * is not an array (corrupt storage) holds nothing.
 *
 * Age is checked first, so a stale session is reported as stale whatever its
 * other fields look like. Everything that reaches `toSend` has passed
 * `quizSessionSchema`.
 */
export function triageCachedQuizSessions(
  cached: unknown,
  now: Date,
): QuizSessionTriage {
  const triage: QuizSessionTriage = { toSend: [], expired: [], invalid: [] };
  if (!Array.isArray(cached)) {
    return triage;
  }
  for (const entry of cached as unknown[]) {
    const startedAt = startedAtOf(entry);
    if (typeof startedAt === 'string' && isQuizSessionExpired(startedAt, now)) {
      triage.expired.push({
        id: idOf(entry),
        startedAt,
        reason: 'started more than 30 days ago',
      });
      continue;
    }
    const validation = validateQuizSession(entry);
    if (validation.valid) {
      triage.toSend.push(validation.session);
    } else {
      triage.invalid.push({ id: idOf(entry), reason: validation.reason });
    }
  }
  return triage;
}

/** Splits sessions into batches the API accepts (at most 50 each). */
export function chunkQuizSessions(
  sessions: readonly QuizSession[],
  size: number = QUIZ_SESSION_BATCH_MAX,
): QuizSession[][] {
  const chunks: QuizSession[][] = [];
  for (let start = 0; start < sessions.length; start += size) {
    chunks.push(sessions.slice(start, start + size));
  }
  return chunks;
}

/** The API's batch response, or null when it is not the shape the contract promises. */
export function parseQuizSessionBatchResult(
  response: unknown,
): QuizSessionBatchResult | null {
  const parsed = quizSessionBatchResultSchema.safeParse(response);
  return parsed.success ? parsed.data : null;
}

/** True when the two copies show the same progress. */
function sameProgress(a: QuizSession, b: QuizSession): boolean {
  return (
    a.length === b.length &&
    a.furthestCardReached === b.furthestCardReached &&
    a.completed === b.completed
  );
}

function asCachedSession(entry: unknown): QuizSession | null {
  const validation = validateQuizSession(entry);
  return validation.valid ? validation.session : null;
}

export interface AppliedBatchResult {
  /** What the cache holds after the response. */
  remaining: QuizSession[];
  /** Rejected by the API: dropped from the cache, to be reported. */
  rejected: { id: string; reason: string }[];
}

/**
 * Applies the API's answer for one batch to the cache.
 *
 * A session leaves the cache only when its id comes back in `saved`, or in
 * `rejected` (which the caller reports). Everything else stays for the next
 * attempt, including sessions the response does not mention.
 *
 * A `saved` session is kept when the student has moved on since it was sent:
 * the cache then holds newer progress than the API confirmed.
 *
 * `cached` is the cache as it is now, which may have changed since sending.
 * `sent` is the batch as it was sent.
 */
export function applyQuizSessionBatchResult({
  cached,
  sent,
  result,
}: {
  cached: unknown;
  sent: readonly QuizSession[];
  result: QuizSessionBatchResult;
}): AppliedBatchResult {
  const sentById = new Map(sent.map((session) => [session.id, session]));
  const savedIds = new Set(result.saved);
  const rejectedIds = new Set(result.rejected.map((entry) => entry.id));

  const remaining: QuizSession[] = [];
  for (const entry of Array.isArray(cached) ? (cached as unknown[]) : []) {
    const session = asCachedSession(entry);
    if (!session) {
      continue;
    }
    if (rejectedIds.has(session.id) && sentById.has(session.id)) {
      continue;
    }
    const sentCopy = sentById.get(session.id);
    if (
      savedIds.has(session.id) &&
      sentCopy &&
      sameProgress(sentCopy, session)
    ) {
      continue;
    }
    remaining.push(session);
  }

  return {
    remaining,
    rejected: result.rejected.filter((entry) => sentById.has(entry.id)),
  };
}
