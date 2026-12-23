import type { AuthPort } from '@application/ports/authPort';
import { createExampleInfrastructure } from '@infrastructure/exampleInfrastructure';
import { createMockExampleWithVocabularyList } from '@testing/factories/exampleFactory';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const http = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));

vi.mock('@infrastructure/http/client', () => ({
  createHttpClient: () => http,
}));

const auth = {} as AuthPort;

/** What axios throws for a 4xx from lcs-api's error handler. */
function apiFailure(status: number, message: string | null) {
  return Object.assign(new Error(`Request failed with status code ${status}`), {
    response: {
      status,
      data: message === null ? {} : { error: { message, code: 'ANY_CODE' } },
    },
  });
}

describe('api error messages from the example infrastructure', () => {
  const examples = createExampleInfrastructure('http://api.test', auth);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('updateExamples throws the API message from a 409', async () => {
    http.put.mockRejectedValue(apiFailure(409, 'Vocabulary 12 does not exist'));

    await expect(examples.updateExamples([])).rejects.toThrow(
      'Vocabulary 12 does not exist',
    );
  });

  it('updateExamples returns the bare array the API sends', async () => {
    const updated = createMockExampleWithVocabularyList(1);
    http.put.mockResolvedValue(updated);

    await expect(examples.updateExamples([])).resolves.toEqual(updated);
  });
});
