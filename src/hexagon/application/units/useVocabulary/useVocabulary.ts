import type {
  CreateNonVerbVocabulary,
  CreateVerbVocabulary,
  Vocabulary,
} from '@learncraft-spanish/shared';
import { useVocabularyAdapter } from '@application/adapters/vocabularyAdapter';
import {
  normalizeQueryError,
  queryDefaults,
} from '@application/utils/queryUtils';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

export interface UseVocabularyResult {
  // Read operations
  vocabulary: Vocabulary[];
  loading: boolean;
  error: Error | null;
  getById: (id: string) => Promise<Vocabulary | null>;

  // Write operations. Only the vocabulary editor uses these; the live callers
  // (Example editor, Get Help) read `vocabulary`, `loading` and `error` only.
  /** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
  createVerbVocabulary: (command: CreateVerbVocabulary[]) => Promise<number[]>;
  /** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
  createNonVerbVocabulary: (
    command: CreateNonVerbVocabulary[],
  ) => Promise<number[]>;
  /** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
  deleteVocabulary: (ids: string[]) => Promise<number>;
  /** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
  creating: boolean;
  /** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
  creationError: Error | null;
  /** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
  deleting: boolean;
  /** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
  deletionError: Error | null;
}

/**
 * Hook to fetch and manage vocabulary.
 * This unit hook provides operations for all vocabulary types.
 */
export default function useVocabulary(): UseVocabularyResult {
  // Get query client for cache invalidation
  const queryClient = useQueryClient();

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

  // DEPRECATED(vocabulary-editor): the four mutations below back the deprecated
  // create and delete members; only the vocabulary editor calls them.
  // Mutations for vocabulary operations
  const verbMutation = useMutation({
    mutationFn: adapter.createVocabulary,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
    },
  });

  const nonVerbMutation = useMutation({
    mutationFn: adapter.createVocabulary,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
    },
  });

  const batchMutation = useMutation({
    mutationFn: adapter.createVocabulary,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (ids: number[]) => adapter.deleteVocabulary(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
    },
  });

  // Helper for getting a vocabulary item by ID
  const getById = async (id: string): Promise<Vocabulary | null> => {
    const idNumber = Number.parseInt(id);
    if (Number.isNaN(idNumber)) {
      throw new TypeError('Invalid vocabulary ID');
    }
    return adapter.getVocabularyById(idNumber);
  };

  // Create operations with type assertions
  const createVerbVocabulary = async (
    command: CreateVerbVocabulary[],
  ): Promise<number[]> => {
    const result = await verbMutation.mutateAsync(command);
    return result;
  };

  const createNonVerbVocabulary = async (
    command: CreateNonVerbVocabulary[],
  ): Promise<number[]> => {
    const result = await nonVerbMutation.mutateAsync(command);
    return result;
  };

  const deleteVocabulary = async (ids: string[]): Promise<number> => {
    const idNumbers = ids.map(Number.parseInt);
    if (idNumbers.some(Number.isNaN)) {
      throw new TypeError('Invalid vocabulary ID');
    }
    return deleteMutation.mutateAsync(idNumbers);
  };

  // Combine errors from all mutations
  const creationError = normalizeQueryError(
    verbMutation.error || nonVerbMutation.error || batchMutation.error,
  );

  const deletionError = normalizeQueryError(deleteMutation.error);

  return {
    // Read operations
    vocabulary: data as Vocabulary[],
    loading: isLoading,
    error: normalizeQueryError(error),
    getById,

    // Write operations
    createVerbVocabulary,
    createNonVerbVocabulary,
    deleteVocabulary,
    creating:
      verbMutation.isPending ||
      nonVerbMutation.isPending ||
      batchMutation.isPending,
    deleting: deleteMutation.isPending,
    creationError,
    deletionError,
  };
}
