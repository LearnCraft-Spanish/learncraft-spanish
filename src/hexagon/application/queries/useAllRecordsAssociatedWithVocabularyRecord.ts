import type { VocabularyRelatedRecords } from '@learncraft-spanish/shared';
import { useVocabularyAdapter } from '@application/adapters/vocabularyAdapter';
import { useQuery } from '@tanstack/react-query';

export interface UseAllRecordsAssociatedWithVocabularyRecordReturn {
  data: VocabularyRelatedRecords | undefined;
  isLoading: boolean;
  error: Error | null;
}

export function useAllRecordsAssociatedWithVocabularyRecord(
  id: number | undefined,
): UseAllRecordsAssociatedWithVocabularyRecordReturn {
  const { getRelatedRecords } = useVocabularyAdapter();

  const { data, isLoading, error } = useQuery({
    queryKey: ['vocabulary-related-records', id],
    queryFn: () => getRelatedRecords(id!),
    enabled: !!id,
  });

  return { data, isLoading, error };
}
