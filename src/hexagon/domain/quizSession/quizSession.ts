import type {
  AudioMode,
  QuizFormat,
  QuizPreset,
  QuizSession,
  QuizSessionStudentRole,
  QuizSource,
  ReviewMode,
} from '@learncraft-spanish/shared';
import { AudioQuizType } from '@domain/audioQuizzing';
import {
  quizPresetSchema,
  quizSessionSchema,
} from '@learncraft-spanish/shared';

/**
 * Quiz Session: one sitting of one quiz by one Student or Limited Student.
 * The record's shape and rules live in `@learncraft-spanish/shared`
 * (`quizSessionSchema`); this file holds the frontend's pure rules for
 * building a record, advancing it and checking it.
 */

/** A cached session older than this is dropped, never sent. */
export const QUIZ_SESSION_MAX_AGE_DAYS = 30;
const QUIZ_SESSION_MAX_AGE_MS = QUIZ_SESSION_MAX_AGE_DAYS * 24 * 60 * 60 * 1000;

/**
 * Everything about a quiz that is known when it starts, apart from the
 * session's identity, the student's role, the quiz length and the progress.
 * Each quiz entry point snapshots one of these when its quiz starts.
 *
 * `targeting` is not stored: it is `targeted` exactly when `skillTagKeys` is
 * not empty.
 */
export interface QuizSessionDescriptor {
  source: QuizSource;
  format: QuizFormat;
  /** Present if and only if `format` is `audio`. */
  audioMode: AudioMode | null;
  reviewMode: ReviewMode;
  /** The official quiz's `quizzes.id`; only for the `official` source. */
  officialQuizId: number | null;
  /** The lesson range used. All null for an official quiz. */
  courseId: number | null;
  fromLesson: number | null;
  toLesson: number | null;
  /** The `key` of every skill tag used; a preset's keys when one was used. */
  skillTagKeys: string[];
  /** The filter preset used, if any. */
  preset: QuizPreset | null;
}

/** The part of a session that changes while the student works through it. */
export interface QuizProgress {
  /** Cards in the quiz right now (audio: after bad-audio examples are dropped). */
  length: number;
  /** 1-based number of the card the student is on. */
  cardNumber: number;
  /** True once the student is on the end screen. */
  isComplete: boolean;
}

export type QuizSessionValidation =
  { valid: true; session: QuizSession } | { valid: false; reason: string };

/**
 * A new session at the moment its quiz starts: card 1, not completed.
 * `now` is taken in UTC; the timestamp always carries the `Z` suffix.
 *
 * The result is not guaranteed valid: pass it through `validateQuizSession`
 * before it is cached or sent.
 */
export function startQuizSession({
  descriptor,
  id,
  now,
  studentRole,
  length,
}: {
  descriptor: QuizSessionDescriptor;
  id: string;
  now: Date;
  studentRole: QuizSessionStudentRole;
  length: number;
}): QuizSession {
  return {
    id,
    startedAt: now.toISOString(),
    source: descriptor.source,
    format: descriptor.format,
    audioMode: descriptor.audioMode,
    reviewMode: descriptor.reviewMode,
    targeting: descriptor.skillTagKeys.length > 0 ? 'targeted' : 'untargeted',
    length,
    furthestCardReached: 1,
    completed: false,
    studentRole,
    officialQuizId: descriptor.officialQuizId,
    courseId: descriptor.courseId,
    fromLesson: descriptor.fromLesson,
    toLesson: descriptor.toLesson,
    skillTagKeys: [...descriptor.skillTagKeys],
    preset: descriptor.preset,
  };
}

/**
 * The session after the student's latest progress.
 *
 * - `furthestCardReached` never decreases: going back to an earlier card does
 *   not lower it. It is only held at the quiz length, because the length can
 *   shrink while an audio quiz drops examples with bad audio.
 * - `completed` is latched: once the student has reached the end screen, going
 *   back from it does not undo that. A completed session has reached its
 *   last card.
 */
export function recordQuizProgress(
  session: QuizSession,
  { length, cardNumber, isComplete }: QuizProgress,
): QuizSession {
  const completed = session.completed || isComplete;
  const reached = Math.max(session.furthestCardReached, cardNumber, 1);
  return {
    ...session,
    length,
    completed,
    furthestCardReached: completed ? length : Math.min(reached, length),
  };
}

/** Checks a candidate record against every rule of the shared contract. */
export function validateQuizSession(candidate: unknown): QuizSessionValidation {
  const result = quizSessionSchema.safeParse(candidate);
  if (result.success) {
    return { valid: true, session: result.data };
  }
  const reason = result.error.issues
    .map((issue) =>
      issue.path.length > 0
        ? `${issue.path.join('.')}: ${issue.message}`
        : issue.message,
    )
    .join('; ');
  return { valid: false, reason };
}

/** True when the session started more than 30 days before `now`. */
export function isQuizSessionExpired(startedAt: unknown, now: Date): boolean {
  if (typeof startedAt !== 'string') {
    return false;
  }
  const started = Date.parse(startedAt);
  if (Number.isNaN(started)) {
    return false;
  }
  return now.getTime() - started > QUIZ_SESSION_MAX_AGE_MS;
}

/** The Audio Mode a Speaking or Listening audio quiz is recorded under. */
export function audioModeFor(audioQuizType: AudioQuizType): AudioMode {
  return audioQuizType === AudioQuizType.Listening ? 'listening' : 'speaking';
}

/**
 * The Quiz Preset for a filter preset picker value, or null when none applies.
 * The picker's "None" is not a Quiz Preset.
 */
export function quizPresetFor(filterPreset: string): QuizPreset | null {
  const parsed = quizPresetSchema.safeParse(filterPreset);
  return parsed.success ? parsed.data : null;
}
