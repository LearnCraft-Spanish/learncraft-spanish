import type { PaginationState } from '@application/units/Pagination/usePagination';
import type { ExampleWithVocabulary } from '@learncraft-spanish/shared';
import { useExampleByIdsQuery } from '@application/queries/ExampleQueries/useExampleByIdsQuery';
import { usePagination } from '@application/units/Pagination/usePagination';
import { useMemo } from 'react';

const PAGE_SIZE = 25;

export interface UseSearchByIdsResultsParams {
  ids: number[];
}

export interface UseSearchByIdsResultsResult {
  examples: ExampleWithVocabulary[] | undefined;
  isLoading: boolean;
  error: Error | null;
  paginationState: PaginationState;
}

export function useSearchByIdsResults({
  ids,
}: UseSearchByIdsResultsParams): UseSearchByIdsResultsResult {
  const { examples, isLoading, error } = useExampleByIdsQuery(ids);

  const paginationState = usePagination({
    itemsPerPage: PAGE_SIZE,
    totalItems: examples?.length ?? 0,
  });

  const paginatedExamples = useMemo(() => {
    if (!examples) return undefined;
    return examples.slice(paginationState.startIndex, paginationState.endIndex);
  }, [examples, paginationState.startIndex, paginationState.endIndex]);

  return {
    examples: paginatedExamples,
    isLoading,
    error: error ?? null,
    paginationState,
  };
}
