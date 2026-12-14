import type { AuthPort } from '@application/ports/authPort';
import { createExampleInfrastructure } from '@infrastructure/exampleInfrastructure';
import { createVocabularyInfrastructure } from '@infrastructure/vocabulary/vocabularyInfrastructure';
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

describe('api error messages from the vocabulary and example infrastructure', () => {
  const vocabulary = createVocabularyInfrastructure('http://api.test', auth);
  const examples = createExampleInfrastructure('http://api.test', auth);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  // DEPRECATED(vocabulary-editor): tests deprecated vocabulary editor code; remove with it.
  it('createVocabulary throws the API message from a 409', async () => {
    http.post.mockRejectedValue(
      apiFailure(409, 'A vocabulary item with this word already exists'),
    );

    await expect(vocabulary.createVocabulary([])).rejects.toThrow(
      'A vocabulary item with this word already exists',
    );
  });

  // DEPRECATED(vocabulary-editor): tests deprecated vocabulary editor code; remove with it.
  it('createVocabulary keeps the client message when the API sent none', async () => {
    http.post.mockRejectedValue(apiFailure(500, null));

    await expect(vocabulary.createVocabulary([])).rejects.toThrow(
      'Request failed with status code 500',
    );
  });

  // DEPRECATED(vocabulary-editor): tests deprecated vocabulary editor code; remove with it.
  it('createVocabulary returns the created ids on success', async () => {
    http.post.mockResolvedValue([4, 5]);

    await expect(vocabulary.createVocabulary([])).resolves.toEqual([4, 5]);
  });

  // DEPRECATED(vocabulary-editor): tests deprecated vocabulary editor code; remove with it.
  it('deleteVocabulary throws the API message from a 400', async () => {
    http.delete.mockRejectedValue(
      apiFailure(400, 'Vocabulary is still used by examples'),
    );

    await expect(vocabulary.deleteVocabulary([1])).rejects.toThrow(
      'Vocabulary is still used by examples',
    );
  });

  // DEPRECATED(vocabulary-editor): tests deprecated vocabulary editor code; remove with it.
  it('deleteVocabulary falls back to its own text when the API sent no message', async () => {
    http.delete.mockRejectedValue(apiFailure(500, null));

    await expect(vocabulary.deleteVocabulary([1])).rejects.toThrow(
      'Failed to delete vocabulary',
    );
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
