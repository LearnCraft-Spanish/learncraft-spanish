// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { MockInstance } from 'vitest';
import { overrideMockVocabularyAdapter } from '@application/adapters/vocabularyAdapter.mock';
import { useDeleteVocabularyMutation } from '@application/queries/useDeleteVocabularyMutation';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

function renderMutation() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
  const wrapper = ({ children }: { children: React.ReactNode }) =>
    React.createElement(QueryClientProvider, { client: queryClient }, children);
  const hook = renderHook(() => useDeleteVocabularyMutation(), { wrapper });
  return { ...hook, invalidate };
}

function invalidatedKeys(
  invalidate: MockInstance<QueryClient['invalidateQueries']>,
): unknown[] {
  return invalidate.mock.calls.map(([filters]) => filters?.queryKey);
}

describe('useDeleteVocabularyMutation', () => {
  it('deletes through the adapter and resolves with the count', async () => {
    const deleteVocabulary = vi.fn().mockResolvedValue(3);
    overrideMockVocabularyAdapter({ deleteVocabulary });
    const { result } = renderMutation();

    let deleted: number | undefined;
    await act(async () => {
      deleted = await result.current.deleteVocabulary([7]);
    });

    expect(deleteVocabulary).toHaveBeenCalledWith([7]);
    expect(deleted).toBe(3);
  });

  it('refreshes the vocabulary lists and the records linked to the item', async () => {
    overrideMockVocabularyAdapter({
      deleteVocabulary: vi.fn().mockResolvedValue(1),
    });
    const { result, invalidate } = renderMutation();

    await act(async () => {
      await result.current.deleteVocabulary([7]);
    });

    expect(invalidatedKeys(invalidate)).toEqual([
      ['vocabulary'],
      ['vocabulary-related-records'],
      ['examples'],
      ['lessonsByVocabulary'],
    ]);
  });

  it('rejects with the API message and still refreshes the stale lists', async () => {
    overrideMockVocabularyAdapter({
      deleteVocabulary: vi
        .fn()
        .mockRejectedValue(new Error('Vocabulary 7 does not exist')),
    });
    const { result, invalidate } = renderMutation();

    await act(async () => {
      await expect(result.current.deleteVocabulary([7])).rejects.toThrow(
        'Vocabulary 7 does not exist',
      );
    });

    expect(invalidatedKeys(invalidate)).toContainEqual(['vocabulary']);
  });
});
