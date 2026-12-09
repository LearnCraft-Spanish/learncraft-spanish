import type { VocabularyRelatedRecords } from '@learncraft-spanish/shared';
import { useAllRecordsAssociatedWithVocabularyRecord } from '@application/queries/useAllRecordsAssociatedWithVocabularyRecord';
import { useDeleteVocabularyMutation } from '@application/queries/useDeleteVocabularyMutation';
import { useCallback } from 'react';

export interface UseVocabularyDeletionResult {
  /** What deleting the item also deletes. Undefined until it has loaded. */
  relatedRecords: VocabularyRelatedRecords | undefined;
  relatedRecordsLoading: boolean;
  relatedRecordsError: Error | null;
  /**
   * Deletes this vocabulary item and refreshes the vocabulary lists. Rejects
   * with the API's message when the API refuses.
   */
  deleteVocabularyRecord: () => Promise<number>;
}

/**
 * Deleting one vocabulary item: the records that go with it, and the delete
 * itself. Composes the two queries so the delete modal calls one hook.
 */
export default function useVocabularyDeletion(
  vocabularyId: number,
): UseVocabularyDeletionResult {
  const {
    data: relatedRecords,
    isLoading: relatedRecordsLoading,
    error: relatedRecordsError,
  } = useAllRecordsAssociatedWithVocabularyRecord(vocabularyId);
  const { deleteVocabulary } = useDeleteVocabularyMutation();

  const deleteVocabularyRecord = useCallback(
    (): Promise<number> => deleteVocabulary([vocabularyId]),
    [deleteVocabulary, vocabularyId],
  );

  return {
    relatedRecords,
    relatedRecordsLoading,
    relatedRecordsError,
    deleteVocabularyRecord,
  };
}
