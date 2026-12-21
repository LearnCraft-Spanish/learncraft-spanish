// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { VocabularyRelatedRecords } from '@learncraft-spanish/shared';
import { useVocabularyAdapter } from '@application/adapters/vocabularyAdapter';
import { useQuery } from '@tanstack/react-query';

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export interface UseAllRecordsAssociatedWithVocabularyRecordReturn {
  data: VocabularyRelatedRecords | undefined;
  isLoading: boolean;
  error: Error | null;
}

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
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
