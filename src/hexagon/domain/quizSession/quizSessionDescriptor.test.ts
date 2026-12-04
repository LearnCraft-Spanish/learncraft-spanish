import { AudioQuizType } from '@domain/audioQuizzing';
import {
  startQuizSession,
  validateQuizSession,
} from '@domain/quizSession/quizSession';
import {
  describeCustomQuiz,
  describeLimitedAudioQuiz,
  describeMyFlashcardsQuiz,
  describeOfficialQuiz,
} from '@domain/quizSession/quizSessionDescriptor';
import { describe, expect, it } from 'vitest';

const lessonRange = { courseId: 2, fromLesson: 1, toLesson: 10 };
const noTags = { skillTagKeys: [], filterPreset: 'None' };

function isValidWhenStarted(
  descriptor: Parameters<typeof startQuizSession>[0]['descriptor'],
  studentRole: 'student' | 'limited' = 'student',
): boolean {
  const session = startQuizSession({
    descriptor,
    id: '3f2b8c1e-7a4d-4e6b-9c1f-2d5a8b7c6e90',
    now: new Date('2026-12-04T15:30:00.000Z'),
    studentRole,
    length: 10,
  });
  return validateQuizSession(session).valid;
}

describe('describeCustomQuiz', () => {
  it('is a custom, regular, untargeted text quiz with its lesson range', () => {
    const descriptor = describeCustomQuiz({
      audioQuizType: null,
      lessonRange,
      targetFilters: noTags,
    });

    expect(descriptor).toEqual({
      source: 'custom',
      format: 'text',
      audioMode: null,
      reviewMode: 'regular',
      officialQuizId: null,
      courseId: 2,
      fromLesson: 1,
      toLesson: 10,
      skillTagKeys: [],
      preset: null,
    });
  });

  it.each([
    [AudioQuizType.Speaking, 'speaking'],
    [AudioQuizType.Listening, 'listening'],
  ] as const)('is a custom audio quiz in %s mode', (type, audioMode) => {
    const descriptor = describeCustomQuiz({
      audioQuizType: type,
      lessonRange,
      targetFilters: noTags,
    });

    expect(descriptor).toMatchObject({
      source: 'custom',
      format: 'audio',
      audioMode,
      reviewMode: 'regular',
    });
  });

  it('keeps the skill tag keys of a targeted quiz and no preset', () => {
    const descriptor = describeCustomQuiz({
      audioQuizType: null,
      lessonRange,
      targetFilters: {
        skillTagKeys: ['Verb-1', 'Conjugation-Subjunctive past'],
        filterPreset: 'None',
      },
    });

    expect(descriptor.skillTagKeys).toEqual([
      'Verb-1',
      'Conjugation-Subjunctive past',
    ]);
    expect(descriptor.preset).toBeNull();
  });

  it('keeps the preset and its keys when a preset was used', () => {
    const descriptor = describeCustomQuiz({
      audioQuizType: null,
      lessonRange,
      targetFilters: {
        skillTagKeys: ['Verb-1', 'Verb-5'],
        filterPreset: 'Ser/Estar',
      },
    });

    expect(descriptor.preset).toBe('Ser/Estar');
    expect(descriptor.skillTagKeys).toEqual(['Verb-1', 'Verb-5']);
  });

  it('has no preset without tags, whatever the picker says', () => {
    const descriptor = describeCustomQuiz({
      audioQuizType: null,
      lessonRange,
      targetFilters: { skillTagKeys: [], filterPreset: 'Idioms' },
    });

    expect(descriptor.preset).toBeNull();
  });

  it('records a missing lesson range as null', () => {
    const descriptor = describeCustomQuiz({
      audioQuizType: null,
      lessonRange: {
        courseId: undefined,
        fromLesson: undefined,
        toLesson: undefined,
      },
      targetFilters: noTags,
    });

    expect(descriptor).toMatchObject({
      courseId: null,
      fromLesson: null,
      toLesson: null,
    });
  });

  it('describes a valid session in every shape', () => {
    expect(
      isValidWhenStarted(
        describeCustomQuiz({
          audioQuizType: AudioQuizType.Listening,
          lessonRange,
          targetFilters: { skillTagKeys: ['Verb-1'], filterPreset: 'None' },
        }),
      ),
    ).toBe(true);
  });
});

describe('describeLimitedAudioQuiz', () => {
  it('is a custom, untargeted audio quiz', () => {
    const descriptor = describeLimitedAudioQuiz({
      audioQuizType: AudioQuizType.Speaking,
      lessonRange,
    });

    expect(descriptor).toEqual({
      source: 'custom',
      format: 'audio',
      audioMode: 'speaking',
      reviewMode: 'regular',
      officialQuizId: null,
      courseId: 2,
      fromLesson: 1,
      toLesson: 10,
      skillTagKeys: [],
      preset: null,
    });
    expect(isValidWhenStarted(descriptor, 'limited')).toBe(true);
  });
});

describe('describeMyFlashcardsQuiz', () => {
  it('is an srs text quiz', () => {
    const descriptor = describeMyFlashcardsQuiz({
      audioQuizType: null,
      isSrs: true,
      filtering: null,
    });

    expect(descriptor).toMatchObject({
      source: 'myFlashcards',
      format: 'text',
      audioMode: null,
      reviewMode: 'srs',
    });
    expect(isValidWhenStarted(descriptor)).toBe(true);
  });

  it('is a regular text quiz when srs is off', () => {
    const descriptor = describeMyFlashcardsQuiz({
      audioQuizType: null,
      isSrs: false,
      filtering: null,
    });

    expect(descriptor).toMatchObject({
      source: 'myFlashcards',
      format: 'text',
      reviewMode: 'regular',
    });
  });

  it('is a regular audio quiz even when the srs setting is on', () => {
    const descriptor = describeMyFlashcardsQuiz({
      audioQuizType: AudioQuizType.Listening,
      isSrs: true,
      filtering: null,
    });

    expect(descriptor).toMatchObject({
      source: 'myFlashcards',
      format: 'audio',
      audioMode: 'listening',
      reviewMode: 'regular',
    });
    expect(isValidWhenStarted(descriptor)).toBe(true);
  });

  it('has no lesson range and no tags without advanced filtering', () => {
    const descriptor = describeMyFlashcardsQuiz({
      audioQuizType: null,
      isSrs: false,
      filtering: null,
    });

    expect(descriptor).toMatchObject({
      courseId: null,
      fromLesson: null,
      toLesson: null,
      skillTagKeys: [],
      preset: null,
    });
  });

  it('records the lesson range and tags when advanced filtering was used', () => {
    const descriptor = describeMyFlashcardsQuiz({
      audioQuizType: null,
      isSrs: false,
      filtering: {
        lessonRange,
        targetFilters: {
          skillTagKeys: ['Subcategory-49'],
          filterPreset: 'Idioms',
        },
      },
    });

    expect(descriptor).toMatchObject({
      courseId: 2,
      fromLesson: 1,
      toLesson: 10,
      skillTagKeys: ['Subcategory-49'],
      preset: 'Idioms',
    });
  });
});

describe('describeOfficialQuiz', () => {
  it('is a regular, untargeted text quiz with no lesson range', () => {
    const descriptor = describeOfficialQuiz({ officialQuizId: 42 });

    expect(descriptor).toEqual({
      source: 'official',
      format: 'text',
      audioMode: null,
      reviewMode: 'regular',
      officialQuizId: 42,
      courseId: null,
      fromLesson: null,
      toLesson: null,
      skillTagKeys: [],
      preset: null,
    });
    expect(isValidWhenStarted(descriptor)).toBe(true);
  });
});
