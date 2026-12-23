import type { Vocabulary } from '@learncraft-spanish/shared';
import { useVocabularyAdapter } from '@application/adapters/vocabularyAdapter';
import {
  normalizeQueryError,
  queryDefaults,
} from '@application/utils/queryUtils';
import { useQuery } from '@tanstack/react-query';

export interface UseVocabularyResult {
  vocabulary: Vocabulary[];
  loading: boolean;
  error: Error | null;
  getById: (id: string) => Promise<Vocabulary | null>;
}

/**
 * Hook to fetch vocabulary, verb and nonverb.
 */
export default function useVocabulary(): UseVocabularyResult {
  // Create adapter - infrastructure is composed internally
  const adapter = useVocabularyAdapter();

  // Query for fetching vocabulary
  const {
    data = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['vocabulary'],
    queryFn: () => adapter.getVocabulary(),
    ...queryDefaults.liveReferenceData,
  });

  // Helper for getting a vocabulary item by ID
  const getById = async (id: string): Promise<Vocabulary | null> => {
    const idNumber = Number.parseInt(id);
    if (Number.isNaN(idNumber)) {
      throw new TypeError('Invalid vocabulary ID');
    }
    return adapter.getVocabularyById(idNumber);
  };

  return {
    vocabulary: data as Vocabulary[],
    loading: isLoading,
    error: normalizeQueryError(error),
    getById,
  };
}
