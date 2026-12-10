// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import { overrideMockVocabularyAdapter } from '@application/adapters/vocabularyAdapter.mock';
import useVocabularyDeletion from '@application/units/useVocabularyDeletion/useVocabularyDeletion';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createMockVocabularyRelatedRecords } from '@testing/factories/vocabularyFactories';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { describe, expect, it, vi } from 'vitest';

describe('useVocabularyDeletion', () => {
  it('loads the records that go with the vocabulary item', async () => {
    const related = createMockVocabularyRelatedRecords({
      vocabularyRecordId: 12,
    });
    const getRelatedRecords = vi.fn().mockResolvedValue(related);
    overrideMockVocabularyAdapter({ getRelatedRecords });

    const { result } = renderHook(() => useVocabularyDeletion(12), {
      wrapper: TestQueryClientProvider,
    });

    expect(result.current.relatedRecordsLoading).toBe(true);
    await waitFor(() =>
      expect(result.current.relatedRecordsLoading).toBe(false),
    );
    expect(getRelatedRecords).toHaveBeenCalledWith(12);
    expect(result.current.relatedRecords).toEqual(related);
    expect(result.current.relatedRecordsError).toBeNull();
  });

  it('exposes the error when the related records cannot be loaded', async () => {
    overrideMockVocabularyAdapter({
      getRelatedRecords: vi.fn().mockRejectedValue(new Error('Not found')),
    });

    const { result } = renderHook(() => useVocabularyDeletion(12), {
      wrapper: TestQueryClientProvider,
    });

    await waitFor(() =>
      expect(result.current.relatedRecordsLoading).toBe(false),
    );
    expect(result.current.relatedRecordsError?.message).toBe('Not found');
    expect(result.current.relatedRecords).toBeUndefined();
  });

  it('deletes only its own vocabulary item', async () => {
    const deleteVocabulary = vi.fn().mockResolvedValue(1);
    overrideMockVocabularyAdapter({ deleteVocabulary });
    const { result } = renderHook(() => useVocabularyDeletion(12), {
      wrapper: TestQueryClientProvider,
    });

    await act(async () => {
      await result.current.deleteVocabularyRecord();
    });

    expect(deleteVocabulary).toHaveBeenCalledWith([12]);
  });

  it('rejects with the API message when the delete is refused', async () => {
    overrideMockVocabularyAdapter({
      deleteVocabulary: vi
        .fn()
        .mockRejectedValue(new Error('Vocabulary is still in use')),
    });
    const { result } = renderHook(() => useVocabularyDeletion(12), {
      wrapper: TestQueryClientProvider,
    });

    await act(async () => {
      await expect(result.current.deleteVocabularyRecord()).rejects.toThrow(
        'Vocabulary is still in use',
      );
    });
  });
});
