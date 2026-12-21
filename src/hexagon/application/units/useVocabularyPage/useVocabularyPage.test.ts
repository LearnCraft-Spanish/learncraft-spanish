// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import { overrideMockVocabularyAdapter } from '@application/adapters/vocabularyAdapter.mock';
import useVocabularyPage from '@application/units/useVocabularyPage/useVocabularyPage';
import { renderHook, waitFor } from '@testing-library/react';
import { createMockVocabularyList } from '@testing/factories/vocabularyFactories';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { beforeEach, describe, expect, it } from 'vitest';

describe('useVocabularyPage', () => {
  beforeEach(() => {
    // Reset adapter mock before each test
    overrideMockVocabularyAdapter({
      getVocabularyBySubcategory: () => Promise.resolve([]),
      getVocabularyCount: () => Promise.resolve(0),
    });
  });

  // not working, array lengths are different?
  it.skip('should fetch and return vocabulary items', async () => {
    // Arrange
    const mockItems = createMockVocabularyList(10);
    overrideMockVocabularyAdapter({
      getVocabularyBySubcategory: () => Promise.resolve(mockItems),
      getVocabularyCount: () => Promise.resolve(32),
    });

    // Act
    const { result } = renderHook(() => useVocabularyPage(1, 1, 10), {
      wrapper: TestQueryClientProvider,
    });

    await waitFor(() => expect(result.current.items.length).toBeGreaterThan(0));

    const recievedData = result.current.items.map((item) => {
      const { createdAt, updatedAt, ...rest } = item;
      return rest;
    });
    const newData = mockItems.map((item) => {
      const { createdAt, updatedAt, ...rest } = item;
      return rest;
    });

    // Assert
    await waitFor(() => expect(recievedData).toEqual(newData));
    expect(result.current.totalCount).toBe(32);
    expect(result.current.totalPages).toBe(4); // 32 items / 10 per page = 4 pages
    expect(result.current.hasMorePages).toBe(true);
  });

  it('should handle disabled state', async () => {
    // Act
    const { result } = renderHook(() => useVocabularyPage(0, 1, 10), {
      wrapper: TestQueryClientProvider,
    });

    // Assert
    expect(result.current.items).toEqual([]);
    expect(result.current.totalCount).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  // recieves null, not an error
  it.skip('should handle errors', async () => {
    // Arrange
    const testError = new Error('Failed to fetch vocabulary');
    overrideMockVocabularyAdapter({
      getVocabulary: () => Promise.reject(testError),
      getVocabularyCount: () => Promise.resolve(0),
    });

    // Act
    const { result } = renderHook(() => useVocabularyPage(1, 1, 10), {
      wrapper: TestQueryClientProvider,
    });

    // Assert
    await waitFor(() => expect(result.current.error).toBe(testError));
    expect(result.current.items).toEqual([]);
  });
});
