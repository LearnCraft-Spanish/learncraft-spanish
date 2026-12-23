import { overrideMockVocabularyAdapter } from '@application/adapters/vocabularyAdapter.mock';
import useVocabulary from '@application/units/useVocabulary/useVocabulary';
import { renderHook, waitFor } from '@testing-library/react';
import {
  createMockVocabulary,
  createMockVocabularyList,
} from '@testing/factories/vocabularyFactories';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { describe, expect, it } from 'vitest';

describe('useVocabulary', () => {
  it('should fetch vocabulary data correctly', async () => {
    // Arrange
    const mockData = createMockVocabularyList(3);
    overrideMockVocabularyAdapter({
      getVocabulary: () => Promise.resolve(mockData),
    });

    // Act
    const { result } = renderHook(() => useVocabulary(), {
      wrapper: TestQueryClientProvider,
    });

    // Assert
    // Initial state should show loading
    expect(result.current.loading).toBe(true);

    // After data loads
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.vocabulary).toEqual(mockData);
    expect(result.current.error).toBeNull();
  });

  it('should handle fetch errors correctly', async () => {
    // Arrange
    const testError = new Error('Failed to fetch vocabulary');
    overrideMockVocabularyAdapter({
      getVocabulary: () => Promise.reject(testError),
    });

    // Act
    const { result } = renderHook(() => useVocabulary(), {
      wrapper: TestQueryClientProvider,
    });

    // Assert
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeInstanceOf(Error);
    expect(result.current.error?.message).toBe('Failed to fetch vocabulary');
    expect(result.current.vocabulary).toEqual([]);
  });

  it('should get vocabulary by id correctly', async () => {
    // Arrange
    const mockItem = createMockVocabulary({ id: 123 });
    overrideMockVocabularyAdapter({
      getVocabularyById: () => Promise.resolve(mockItem),
    });

    // Act
    const { result } = renderHook(() => useVocabulary(), {
      wrapper: TestQueryClientProvider,
    });
    const itemResult = await result.current.getById('123');

    // Assert
    expect(itemResult).toEqual(mockItem);
  });

  it.skip('should refetch data when refetch is called', async () => {
    // Arrange
    const mockData = createMockVocabularyList(3);
    overrideMockVocabularyAdapter({
      getVocabulary: () => Promise.resolve(mockData),
    });

    // Act
    const { result, rerender } = renderHook(() => useVocabulary(), {
      wrapper: TestQueryClientProvider,
    });

    // Wait for initial load
    await waitFor(() => expect(result.current.loading).toBe(false));

    // Change mock data for refetch
    const newMockData = createMockVocabularyList(2);
    overrideMockVocabularyAdapter({
      getVocabulary: () => Promise.resolve(newMockData),
    });

    // Re-render the hook to pick up the new mock
    rerender();

    // Assert
    expect(result.current.vocabulary).toEqual(newMockData);
  });
});
