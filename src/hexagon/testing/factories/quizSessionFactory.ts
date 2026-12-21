import type { QuizSession } from '@learncraft-spanish/shared';

/**
 * A valid Quiz Session (a custom, untargeted text quiz of 20 cards, left on
 * card 5), with any field overridden.
 */
export function createMockQuizSession(
  overrides: Partial<QuizSession> = {},
): QuizSession {
  return {
    id: '3f2b8c1e-7a4d-4e6b-9c1f-2d5a8b7c6e90',
    startedAt: new Date().toISOString(),
    source: 'custom',
    format: 'text',
    audioMode: null,
    reviewMode: 'regular',
    targeting: 'untargeted',
    length: 20,
    furthestCardReached: 5,
    completed: false,
    studentRole: 'student',
    officialQuizId: null,
    courseId: 2,
    fromLesson: 1,
    toLesson: 10,
    skillTagKeys: [],
    preset: null,
    ...overrides,
  };
}

/** `count` valid sessions, each with its own id. */
export function createMockQuizSessionList(count: number): QuizSession[] {
  return Array.from({ length: count }, (_, index) =>
    createMockQuizSession({
      id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
    }),
  );
}
