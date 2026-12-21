import type { QuizSessionDescriptor } from '@domain/quizSession/quizSession';
import { AudioQuizType } from '@domain/audioQuizzing';
import {
  audioModeFor,
  isQuizSessionExpired,
  quizPresetFor,
  recordQuizProgress,
  startQuizSession,
  validateQuizSession,
} from '@domain/quizSession/quizSession';
import { describe, expect, it } from 'vitest';

const ID = '3f2b8c1e-7a4d-4e6b-9c1f-2d5a8b7c6e90';
const NOW = new Date('2026-12-04T15:30:00.000Z');

const customText: QuizSessionDescriptor = {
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
};

function start(
  descriptor: Partial<QuizSessionDescriptor> = {},
  length = 20,
  studentRole: 'student' | 'limited' = 'student',
) {
  return startQuizSession({
    descriptor: { ...customText, ...descriptor },
    id: ID,
    now: NOW,
    studentRole,
    length,
  });
}

describe('startQuizSession', () => {
  it('starts on card 1, not completed, with the start time in UTC', () => {
    const session = start();

    expect(session.id).toBe(ID);
    expect(session.startedAt).toBe('2026-12-04T15:30:00.000Z');
    expect(session.startedAt.endsWith('Z')).toBe(true);
    expect(session.furthestCardReached).toBe(1);
    expect(session.completed).toBe(false);
    expect(session.length).toBe(20);
  });

  it('copies what the quiz is from the descriptor and the role from the student', () => {
    const session = start(
      { courseId: 3, fromLesson: 2, toLesson: 4 },
      5,
      'limited',
    );

    expect(session).toMatchObject({
      source: 'custom',
      format: 'text',
      audioMode: null,
      reviewMode: 'regular',
      studentRole: 'limited',
      officialQuizId: null,
      courseId: 3,
      fromLesson: 2,
      toLesson: 4,
      skillTagKeys: [],
      preset: null,
    });
  });

  it('is untargeted without skill tag keys and targeted with them', () => {
    expect(start().targeting).toBe('untargeted');
    expect(start({ skillTagKeys: ['Verb-1'] }).targeting).toBe('targeted');
  });

  it('does not share the descriptor’s skill tag array', () => {
    const keys = ['Verb-1'];
    const session = start({ skillTagKeys: keys });

    keys.push('Verb-5');

    expect(session.skillTagKeys).toEqual(['Verb-1']);
  });
});

describe('recordQuizProgress', () => {
  it('moves furthestCardReached forward as the student advances', () => {
    const session = recordQuizProgress(start(), {
      length: 20,
      cardNumber: 7,
      isComplete: false,
    });

    expect(session.furthestCardReached).toBe(7);
    expect(session.completed).toBe(false);
  });

  it('never lowers furthestCardReached when the student goes back', () => {
    let session = start();
    for (const cardNumber of [3, 8, 5, 2, 1, 6]) {
      session = recordQuizProgress(session, {
        length: 20,
        cardNumber,
        isComplete: false,
      });
    }

    expect(session.furthestCardReached).toBe(8);
  });

  it('records card 1 for a quiz that is opened and left at once', () => {
    const session = recordQuizProgress(start(), {
      length: 20,
      cardNumber: 0,
      isComplete: false,
    });

    expect(session.furthestCardReached).toBe(1);
  });

  it('sets completed and the last card at the end screen', () => {
    const session = recordQuizProgress(start(), {
      length: 20,
      cardNumber: 20,
      isComplete: true,
    });

    expect(session.completed).toBe(true);
    expect(session.furthestCardReached).toBe(20);
  });

  it('stays completed when the student goes back from the end screen', () => {
    const completed = recordQuizProgress(start(), {
      length: 20,
      cardNumber: 20,
      isComplete: true,
    });
    const wentBack = recordQuizProgress(completed, {
      length: 20,
      cardNumber: 19,
      isComplete: false,
    });

    expect(wentBack.completed).toBe(true);
    expect(wentBack.furthestCardReached).toBe(20);
  });

  it('follows a length that shrinks when audio examples are dropped', () => {
    const session = recordQuizProgress(
      recordQuizProgress(start(), {
        length: 20,
        cardNumber: 19,
        isComplete: false,
      }),
      { length: 17, cardNumber: 17, isComplete: false },
    );

    expect(session.length).toBe(17);
    expect(session.furthestCardReached).toBe(17);
  });
});

describe('validateQuizSession', () => {
  it('accepts a session that follows the shared contract', () => {
    expect(validateQuizSession(start())).toEqual({
      valid: true,
      session: start(),
    });
  });

  it('rejects an audio quiz with no audio mode and says why', () => {
    const result = validateQuizSession(
      start({ format: 'audio', audioMode: null }),
    );

    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.reason).toContain('audioMode');
    }
  });

  it('rejects an official quiz that has a lesson range', () => {
    const result = validateQuizSession(
      start({ source: 'official', officialQuizId: 4 }),
    );

    expect(result.valid).toBe(false);
  });

  it('rejects a start time with an offset instead of Z', () => {
    const result = validateQuizSession({
      ...start(),
      startedAt: '2026-12-04T09:30:00.000-06:00',
    });

    expect(result.valid).toBe(false);
  });

  it('rejects something that is not a session at all', () => {
    expect(validateQuizSession(null).valid).toBe(false);
    expect(validateQuizSession('nope').valid).toBe(false);
  });
});

describe('isQuizSessionExpired', () => {
  const now = new Date('2026-12-04T12:00:00.000Z');

  it('is false for a session from today', () => {
    expect(isQuizSessionExpired('2026-12-04T11:00:00.000Z', now)).toBe(false);
  });

  it('is false at exactly 30 days', () => {
    expect(isQuizSessionExpired('2026-11-04T12:00:00.000Z', now)).toBe(false);
  });

  it('is true just over 30 days', () => {
    expect(isQuizSessionExpired('2026-11-04T11:59:59.000Z', now)).toBe(true);
  });

  it('is false for a start time that cannot be read', () => {
    expect(isQuizSessionExpired('not a date', now)).toBe(false);
    expect(isQuizSessionExpired(undefined, now)).toBe(false);
  });
});

describe('audioModeFor', () => {
  it('maps the audio quiz type to the audio mode', () => {
    expect(audioModeFor(AudioQuizType.Speaking)).toBe('speaking');
    expect(audioModeFor(AudioQuizType.Listening)).toBe('listening');
  });
});

describe('quizPresetFor', () => {
  it.each(['Ser/Estar', 'Subjunctives', 'Idioms', 'Por/Para'])(
    'keeps the %s preset',
    (preset) => {
      expect(quizPresetFor(preset)).toBe(preset);
    },
  );

  it('maps None to no preset', () => {
    expect(quizPresetFor('None')).toBeNull();
  });
});
