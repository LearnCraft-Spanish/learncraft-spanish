import type { AudioQuizType } from '@domain/audioQuizzing';
import type { QuizSessionDescriptor } from '@domain/quizSession/quizSession';
import { audioModeFor, quizPresetFor } from '@domain/quizSession/quizSession';

/** The lesson range a quiz used. Any part may be missing. */
export interface QuizLessonRange {
  courseId: number | null | undefined;
  fromLesson: number | null | undefined;
  toLesson: number | null | undefined;
}

/** The skill tags a quiz was narrowed to. */
export interface QuizTargetFilters {
  skillTagKeys: readonly string[];
  /** The filter preset picker's value; "None" when no preset applies. */
  filterPreset: string;
}

const NO_LESSON_RANGE = { courseId: null, fromLesson: null, toLesson: null };

function lessonRangeFields(range: QuizLessonRange | null): {
  courseId: number | null;
  fromLesson: number | null;
  toLesson: number | null;
} {
  if (!range) {
    return NO_LESSON_RANGE;
  }
  return {
    courseId: range.courseId ?? null,
    fromLesson: range.fromLesson ?? null,
    toLesson: range.toLesson ?? null,
  };
}

function targetFields(filters: QuizTargetFilters | null): {
  skillTagKeys: string[];
  preset: QuizSessionDescriptor['preset'];
} {
  if (!filters || filters.skillTagKeys.length === 0) {
    return { skillTagKeys: [], preset: null };
  }
  return {
    skillTagKeys: [...filters.skillTagKeys],
    preset: quizPresetFor(filters.filterPreset),
  };
}

/** A Custom Quiz, text or audio, built from its lesson range and tags. */
export function describeCustomQuiz({
  audioQuizType,
  lessonRange,
  targetFilters,
}: {
  /** Set for an audio quiz, null for a text quiz. */
  audioQuizType: AudioQuizType | null;
  lessonRange: QuizLessonRange;
  targetFilters: QuizTargetFilters;
}): QuizSessionDescriptor {
  return {
    source: 'custom',
    format: audioQuizType ? 'audio' : 'text',
    audioMode: audioQuizType ? audioModeFor(audioQuizType) : null,
    reviewMode: 'regular',
    officialQuizId: null,
    ...lessonRangeFields(lessonRange),
    ...targetFields(targetFilters),
  };
}

/**
 * The Limited Student's audio quiz. It counts as a custom quiz, is always
 * audio and is only ever narrowed by lesson range.
 */
export function describeLimitedAudioQuiz({
  audioQuizType,
  lessonRange,
}: {
  audioQuizType: AudioQuizType;
  lessonRange: QuizLessonRange;
}): QuizSessionDescriptor {
  return {
    source: 'custom',
    format: 'audio',
    audioMode: audioModeFor(audioQuizType),
    reviewMode: 'regular',
    officialQuizId: null,
    ...lessonRangeFields(lessonRange),
    skillTagKeys: [],
    preset: null,
  };
}

/**
 * A My Flashcards quiz. A lesson range and skill tags only count when the
 * student turned advanced filtering on (`filtering` is null otherwise).
 * Spaced repetition review only exists for text quizzes.
 */
export function describeMyFlashcardsQuiz({
  audioQuizType,
  isSrs,
  filtering,
}: {
  /** Set for an audio quiz, null for a text quiz. */
  audioQuizType: AudioQuizType | null;
  isSrs: boolean;
  filtering: {
    lessonRange: QuizLessonRange;
    targetFilters: QuizTargetFilters;
  } | null;
}): QuizSessionDescriptor {
  return {
    source: 'myFlashcards',
    format: audioQuizType ? 'audio' : 'text',
    audioMode: audioQuizType ? audioModeFor(audioQuizType) : null,
    reviewMode: !audioQuizType && isSrs ? 'srs' : 'regular',
    officialQuizId: null,
    ...lessonRangeFields(filtering?.lessonRange ?? null),
    ...targetFields(filtering?.targetFilters ?? null),
  };
}

/**
 * An Official Quiz. It is always a regular text quiz, never targeted, and has
 * no lesson range of its own.
 */
export function describeOfficialQuiz({
  officialQuizId,
}: {
  officialQuizId: number;
}): QuizSessionDescriptor {
  return {
    source: 'official',
    format: 'text',
    audioMode: null,
    reviewMode: 'regular',
    officialQuizId,
    ...NO_LESSON_RANGE,
    skillTagKeys: [],
    preset: null,
  };
}
