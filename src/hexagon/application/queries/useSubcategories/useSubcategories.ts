// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { Subcategory } from '@learncraft-spanish/shared';
import { useSubcategoryAdapter } from '@application/adapters/subcategoryAdapter';
import {
  normalizeQueryError,
  queryDefaults,
} from '@application/utils/queryUtils';
import { useQuery } from '@tanstack/react-query';

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export interface UseSubcategoriesResult {
  subcategories: Subcategory[];
  loading: boolean;
  error: Error | null;
  refetch: () => void;
}

/**
 * Hook to fetch and manage subcategories.
 * This is a unit hook with a single responsibility that can be composed into different use cases.
 *
 * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
 */
export function useSubcategories(): UseSubcategoriesResult {
  // Create adapter - infrastructure is now composed internally
  const { getSubcategories } = useSubcategoryAdapter();

  // Use TanStack Query to fetch and cache subcategories
  const {
    data = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['subcategories'],
    queryFn: getSubcategories,
    ...queryDefaults.liveReferenceData, // Staff edit subcategories; refetch on focus once stale
  });

  return {
    subcategories: data,
    loading: isLoading,
    error: normalizeQueryError(error),
    refetch,
  };
}
