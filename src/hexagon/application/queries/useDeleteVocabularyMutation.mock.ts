// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { UseDeleteVocabularyMutationReturn } from '@application/queries/useDeleteVocabularyMutation';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

const defaultMockUseDeleteVocabularyMutation: UseDeleteVocabularyMutationReturn =
  {
    deleteVocabulary: (ids) => Promise.resolve(ids.length),
    deleting: false,
  };

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const {
  mock: mockUseDeleteVocabularyMutation,
  override: overrideMockUseDeleteVocabularyMutation,
  reset: resetMockUseDeleteVocabularyMutation,
} = createOverrideableMock<UseDeleteVocabularyMutationReturn>(
  defaultMockUseDeleteVocabularyMutation,
);

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export default mockUseDeleteVocabularyMutation;
