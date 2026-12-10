import { overrideMockExampleAdapter } from '@application/adapters/exampleAdapter.mock';
import { overrideMockSkillTagsAdapter } from '@application/adapters/skillTagsAdapter.mock';
import { overrideMockSubcategoryAdapter } from '@application/adapters/subcategoryAdapter.mock';
import { overrideMockVocabularyAdapter } from '@application/adapters/vocabularyAdapter.mock';
import { useExamplesToEditQuery } from '@application/queries/ExampleQueries/useExamplesToEditQuery';
import { useAllVocabulary } from '@application/queries/useAllVocabulary';
import { useSkillTags } from '@application/queries/useSkillTags';
import { useSubcategories } from '@application/queries/useSubcategories';
import useVocabulary from '@application/units/useVocabulary';
import {
  focusManager,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * The app's QueryClient holds every query fresh forever (see `src/index.tsx`).
 * These queries hold data that staff change in the database, so each must opt
 * out and refetch when the window is refocused once its data has aged. The
 * client below has the app's defaults so the opt-out is what is under test.
 */
function appLikeClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: Infinity,
        gcTime: Infinity,
        refetchOnWindowFocus: true,
        refetchOnMount: true,
        refetchOnReconnect: true,
        retry: false,
      },
    },
  });
}

function refocusWindow(): void {
  act(() => {
    focusManager.setFocused(false);
    focusManager.setFocused(true);
  });
}

const TEN_MINUTES = 10 * 60 * 1000;

interface Case {
  name: string;
  queryKey: unknown[];
  /** Mocks the adapter and returns the spy counting fetches. */
  mockFetch: () => ReturnType<typeof vi.fn>;
  useQueryUnderTest: () => unknown;
}

const cases: Case[] = [
  {
    name: 'vocabulary (useAllVocabulary)',
    queryKey: ['vocabulary'],
    mockFetch: () => {
      const getVocabulary = vi.fn().mockResolvedValue([]);
      overrideMockVocabularyAdapter({ getVocabulary });
      return getVocabulary;
    },
    useQueryUnderTest: () => useAllVocabulary(),
  },
  {
    name: 'vocabulary (useVocabulary)',
    queryKey: ['vocabulary'],
    mockFetch: () => {
      const getVocabulary = vi.fn().mockResolvedValue([]);
      overrideMockVocabularyAdapter({ getVocabulary });
      return getVocabulary;
    },
    useQueryUnderTest: () => useVocabulary(),
  },
  // DEPRECATED(vocabulary-editor): useSubcategories is used only by the vocabulary editor.
  {
    name: 'subcategories',
    queryKey: ['subcategories'],
    mockFetch: () => {
      const getSubcategories = vi.fn().mockResolvedValue([]);
      overrideMockSubcategoryAdapter({ getSubcategories });
      return getSubcategories;
    },
    useQueryUnderTest: () => useSubcategories(),
  },
  {
    name: 'skill tags',
    queryKey: ['skillTags'],
    mockFetch: () => {
      const getSkillTags = vi.fn().mockResolvedValue([]);
      overrideMockSkillTagsAdapter({ getSkillTags });
      return getSkillTags;
    },
    useQueryUnderTest: () => useSkillTags(),
  },
  {
    name: 'examples to edit',
    queryKey: ['examples', 'to edit', [1, 2]],
    mockFetch: () => {
      const getExamplesForEditingByIds = vi.fn().mockResolvedValue([]);
      overrideMockExampleAdapter({ getExamplesForEditingByIds });
      return getExamplesForEditingByIds;
    },
    useQueryUnderTest: () => useExamplesToEditQuery([1, 2]),
  },
];

describe('queries over data staff edit in the database', () => {
  afterEach(() => {
    focusManager.setFocused(undefined);
  });

  it.each(cases)(
    'refetches $name when the window is refocused after the data has aged',
    async ({ queryKey, mockFetch, useQueryUnderTest }) => {
      const fetchSpy = mockFetch();
      const queryClient = appLikeClient();
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      );
      renderHook(() => useQueryUnderTest(), { wrapper });
      await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(1));
      await waitFor(() =>
        expect(queryClient.getQueryState(queryKey)?.status).toBe('success'),
      );

      queryClient.setQueryData(queryKey, [], {
        updatedAt: Date.now() - TEN_MINUTES,
      });
      refocusWindow();

      await waitFor(() => expect(fetchSpy).toHaveBeenCalledTimes(2));
    },
  );

  it.each(cases)(
    'does not refetch $name on refocus while the data is fresh',
    async ({ queryKey, mockFetch, useQueryUnderTest }) => {
      const fetchSpy = mockFetch();
      const queryClient = appLikeClient();
      const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      );
      renderHook(() => useQueryUnderTest(), { wrapper });
      await waitFor(() =>
        expect(queryClient.getQueryState(queryKey)?.status).toBe('success'),
      );

      refocusWindow();

      expect(fetchSpy).toHaveBeenCalledTimes(1);
    },
  );
});
