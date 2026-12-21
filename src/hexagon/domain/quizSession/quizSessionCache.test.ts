import type { QuizSession } from '@learncraft-spanish/shared';
import {
  applyQuizSessionBatchResult,
  chunkQuizSessions,
  parseQuizSessionBatchResult,
  triageCachedQuizSessions,
} from '@domain/quizSession/quizSessionCache';
import { describe, expect, it } from 'vitest';

const NOW = new Date('2026-12-04T12:00:00.000Z');

function session(overrides: Partial<QuizSession> = {}): QuizSession {
  return {
    id: '3f2b8c1e-7a4d-4e6b-9c1f-2d5a8b7c6e90',
    startedAt: '2026-12-04T11:00:00.000Z',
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

function sessions(count: number): QuizSession[] {
  return Array.from({ length: count }, (_, index) =>
    session({
      id: `00000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
    }),
  );
}

describe('triageCachedQuizSessions', () => {
  it('sends a valid, recent session', () => {
    const triage = triageCachedQuizSessions([session()], NOW);

    expect(triage.toSend).toEqual([session()]);
    expect(triage.expired).toEqual([]);
    expect(triage.invalid).toEqual([]);
  });

  it('drops a session started more than 30 days ago', () => {
    const old = session({ startedAt: '2026-11-04T11:59:59.000Z' });

    const triage = triageCachedQuizSessions([old], NOW);

    expect(triage.toSend).toEqual([]);
    expect(triage.expired).toEqual([
      expect.objectContaining({
        id: old.id,
        startedAt: old.startedAt,
      }),
    ]);
  });

  it('keeps a session started exactly 30 days ago', () => {
    const edge = session({ startedAt: '2026-11-04T12:00:00.000Z' });

    expect(triageCachedQuizSessions([edge], NOW).toSend).toEqual([edge]);
  });

  it('reports an old session as old even when its other fields are broken', () => {
    const triage = triageCachedQuizSessions(
      [{ id: 'abc', startedAt: '2026-01-01T00:00:00.000Z' }],
      NOW,
    );

    expect(triage.expired).toHaveLength(1);
    expect(triage.invalid).toEqual([]);
  });

  it('drops a session that fails the shared schema, with the reason', () => {
    const broken = session({ format: 'audio', audioMode: null });

    const triage = triageCachedQuizSessions([broken], NOW);

    expect(triage.toSend).toEqual([]);
    expect(triage.invalid).toEqual([
      { id: broken.id, reason: expect.stringContaining('audioMode') },
    ]);
  });

  it('drops an entry that is not a session, without an id', () => {
    const triage = triageCachedQuizSessions(['junk', null, 7], NOW);

    expect(triage.invalid).toHaveLength(3);
    expect(triage.invalid.every((entry) => entry.id === null)).toBe(true);
  });

  it('treats a cache that is not an array as empty', () => {
    expect(triageCachedQuizSessions({ oops: true }, NOW)).toEqual({
      toSend: [],
      expired: [],
      invalid: [],
    });
    expect(triageCachedQuizSessions(null, NOW).toSend).toEqual([]);
  });

  it('sorts a mixed cache', () => {
    const fine = session();
    const old = session({
      id: '11111111-1111-4111-8111-111111111111',
      startedAt: '2026-10-01T00:00:00.000Z',
    });
    const broken = session({
      id: '22222222-2222-4222-8222-222222222222',
      length: 0,
    });

    const triage = triageCachedQuizSessions([old, fine, broken], NOW);

    expect(triage.toSend).toEqual([fine]);
    expect(triage.expired.map((entry) => entry.id)).toEqual([old.id]);
    expect(triage.invalid.map((entry) => entry.id)).toEqual([broken.id]);
  });
});

describe('chunkQuizSessions', () => {
  it('splits more than 50 sessions into batches of at most 50', () => {
    const chunks = chunkQuizSessions(sessions(120));

    expect(chunks.map((chunk) => chunk.length)).toEqual([50, 50, 20]);
  });

  it('keeps 50 sessions in one batch', () => {
    expect(
      chunkQuizSessions(sessions(50)).map((chunk) => chunk.length),
    ).toEqual([50]);
  });

  it('keeps every session once and in order', () => {
    const all = sessions(51);

    expect(chunkQuizSessions(all).flat()).toEqual(all);
  });

  it('makes no batch for no sessions', () => {
    expect(chunkQuizSessions([])).toEqual([]);
  });
});

describe('parseQuizSessionBatchResult', () => {
  it('reads the contract’s response', () => {
    const response = {
      saved: ['a'],
      rejected: [{ id: 'b', reason: 'bad' }],
    };

    expect(parseQuizSessionBatchResult(response)).toEqual(response);
  });

  it.each([null, 'ok', {}, { saved: ['a'] }, { saved: [1], rejected: [] }])(
    'returns null for %j',
    (response) => {
      expect(parseQuizSessionBatchResult(response)).toBeNull();
    },
  );
});

describe('applyQuizSessionBatchResult', () => {
  const [first, second, third] = sessions(3);

  it('removes the sessions the API saved', () => {
    const applied = applyQuizSessionBatchResult({
      cached: [first, second],
      sent: [first, second],
      result: { saved: [first.id, second.id], rejected: [] },
    });

    expect(applied.remaining).toEqual([]);
    expect(applied.rejected).toEqual([]);
  });

  it('keeps a session whose id did not come back', () => {
    const applied = applyQuizSessionBatchResult({
      cached: [first, second],
      sent: [first, second],
      result: { saved: [first.id], rejected: [] },
    });

    expect(applied.remaining).toEqual([second]);
  });

  it('drops a rejected session and hands it back to be reported', () => {
    const applied = applyQuizSessionBatchResult({
      cached: [first, second],
      sent: [first, second],
      result: {
        saved: [second.id],
        rejected: [{ id: first.id, reason: 'length must be positive' }],
      },
    });

    expect(applied.remaining).toEqual([]);
    expect(applied.rejected).toEqual([
      { id: first.id, reason: 'length must be positive' },
    ]);
  });

  it('leaves sessions that were not in the batch alone', () => {
    const applied = applyQuizSessionBatchResult({
      cached: [first, third],
      sent: [first],
      result: { saved: [first.id], rejected: [] },
    });

    expect(applied.remaining).toEqual([third]);
  });

  it('ignores ids in the response that were never sent', () => {
    const applied = applyQuizSessionBatchResult({
      cached: [third],
      sent: [first],
      result: {
        saved: [third.id],
        rejected: [{ id: third.id, reason: 'nope' }],
      },
    });

    expect(applied.remaining).toEqual([third]);
    expect(applied.rejected).toEqual([]);
  });

  it('keeps a saved session the student has moved on from since it was sent', () => {
    const movedOn = { ...first, furthestCardReached: 12 };

    const applied = applyQuizSessionBatchResult({
      cached: [movedOn],
      sent: [first],
      result: { saved: [first.id], rejected: [] },
    });

    expect(applied.remaining).toEqual([movedOn]);
  });

  it('keeps a saved session that was completed since it was sent', () => {
    const completed = { ...first, furthestCardReached: 20, completed: true };

    const applied = applyQuizSessionBatchResult({
      cached: [completed],
      sent: [first],
      result: { saved: [first.id], rejected: [] },
    });

    expect(applied.remaining).toEqual([completed]);
  });

  it('keeps sessions the API said nothing about', () => {
    const applied = applyQuizSessionBatchResult({
      cached: [first],
      sent: [first],
      result: { saved: [], rejected: [] },
    });

    expect(applied.remaining).toEqual([first]);
  });

  it('treats a cache that is not an array as empty', () => {
    const applied = applyQuizSessionBatchResult({
      cached: 'corrupt',
      sent: [first],
      result: { saved: [first.id], rejected: [] },
    });

    expect(applied.remaining).toEqual([]);
  });
});
