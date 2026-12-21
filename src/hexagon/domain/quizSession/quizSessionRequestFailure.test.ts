import {
  createQuizSessionRequestFailure,
  isQuizSessionClientError,
} from '@domain/quizSession/quizSessionRequestFailure';
import { describe, expect, it } from 'vitest';

describe('isQuizSessionClientError', () => {
  it.each([400, 401, 403, 404, 422, 429])('is true for a %i', (status) => {
    expect(
      isQuizSessionClientError(createQuizSessionRequestFailure('no', status)),
    ).toBe(true);
  });

  it.each([200, 302, 500, 503])('is false for a %i', (status) => {
    expect(
      isQuizSessionClientError(createQuizSessionRequestFailure('no', status)),
    ).toBe(false);
  });

  it('is false when the API did not answer', () => {
    expect(
      isQuizSessionClientError(createQuizSessionRequestFailure('no', null)),
    ).toBe(false);
  });

  it('is false for anything that is not a request failure', () => {
    expect(isQuizSessionClientError(new Error('boom'))).toBe(false);
    expect(isQuizSessionClientError('400')).toBe(false);
    expect(isQuizSessionClientError(null)).toBe(false);
  });

  it('keeps the message and the cause', () => {
    const cause = new Error('axios');
    const failure = createQuizSessionRequestFailure('nope', 404, cause);

    expect(failure.message).toBe('nope');
    expect(failure.cause).toBe(cause);
  });
});
