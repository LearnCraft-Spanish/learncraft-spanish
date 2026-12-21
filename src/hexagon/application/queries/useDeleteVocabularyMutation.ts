// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import { useVocabularyAdapter } from '@application/adapters/vocabularyAdapter';
import { useMutation, useQueryClient } from '@tanstack/react-query';

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export interface UseDeleteVocabularyMutationReturn {
  /**
   * Deletes the vocabulary items and resolves with how many records the API
   * removed. Rejects with the API's own message when it refuses. The request
   * is not tied to the caller staying mounted, so a modal may close first.
   */
  deleteVocabulary: (ids: number[]) => Promise<number>;
  deleting: boolean;
}

/**
 * Deletes vocabulary and refreshes everything the delete changes: the
 * vocabulary lists and counts (every `['vocabulary', ...]` key), the
 * related-records counts shown in the delete modal, and the examples and
 * lessons that were linked to the deleted items. Refreshes when the request
 * fails too, because a refusal usually means the cached list was out of date.
 *
 * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
 */
export function useDeleteVocabularyMutation(): UseDeleteVocabularyMutationReturn {
  const queryClient = useQueryClient();
  const { deleteVocabulary } = useVocabularyAdapter();

  const mutation = useMutation({
    mutationFn: (ids: number[]) => deleteVocabulary(ids),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['vocabulary'] });
      queryClient.invalidateQueries({
        queryKey: ['vocabulary-related-records'],
      });
      queryClient.invalidateQueries({ queryKey: ['examples'] });
      queryClient.invalidateQueries({ queryKey: ['lessonsByVocabulary'] });
    },
  });

  return {
    deleteVocabulary: mutation.mutateAsync,
    deleting: mutation.isPending,
  };
}
