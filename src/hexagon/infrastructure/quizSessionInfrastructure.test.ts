import type { AuthPort } from '@application/ports/authPort';
import { isQuizSessionClientError } from '@domain/quizSession/quizSessionRequestFailure';
import { createQuizSessionInfrastructure } from '@infrastructure/quizSessionInfrastructure';
import { saveMyQuizSessionsEndpoint } from '@learncraft-spanish/shared';
import { createMockQuizSessionList } from '@testing/factories/quizSessionFactory';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const post = vi.fn();
vi.mock('@infrastructure/http/client', () => ({
  createHttpClient: () => ({ post }),
}));

describe('createQuizSessionInfrastructure', () => {
  const sessions = createMockQuizSessionList(2);
  const port = createQuizSessionInfrastructure(
    'https://api.test',
    {} as AuthPort,
  );

  beforeEach(() => {
    post.mockReset();
  });

  it('posts the sessions to the shared endpoint and returns the answer', async () => {
    const answer = {
      saved: sessions.map((session) => session.id),
      rejected: [],
    };
    post.mockResolvedValue(answer);

    await expect(port.saveMyQuizSessions(sessions)).resolves.toEqual(answer);

    expect(post).toHaveBeenCalledWith(
      saveMyQuizSessionsEndpoint.path,
      saveMyQuizSessionsEndpoint.requiredScopes,
      sessions,
    );
  });

  it('fails with the HTTP status when the API answered with an error', async () => {
    post.mockRejectedValue(
      Object.assign(new Error('Request failed'), { response: { status: 422 } }),
    );

    const failure = await port.saveMyQuizSessions(sessions).catch((e) => e);

    expect(failure).toMatchObject({ status: 422 });
    expect(isQuizSessionClientError(failure)).toBe(true);
  });

  it('fails without a status when the API did not answer', async () => {
    post.mockRejectedValue(new Error('Network Error'));

    const failure = await port.saveMyQuizSessions(sessions).catch((e) => e);

    expect(failure).toMatchObject({ status: null, message: 'Network Error' });
    expect(isQuizSessionClientError(failure)).toBe(false);
  });
});
