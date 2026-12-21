// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { UseVocabularyDeletionResult } from '@application/units/useVocabularyDeletion/useVocabularyDeletion';
import { createMockVocabularyRelatedRecords } from '@testing/factories/vocabularyFactories';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

const defaultMockResult: UseVocabularyDeletionResult = {
  relatedRecords: createMockVocabularyRelatedRecords(),
  relatedRecordsLoading: false,
  relatedRecordsError: null,
  deleteVocabularyRecord: () => Promise.resolve(1),
};

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const {
  mock: mockUseVocabularyDeletion,
  override: overrideMockUseVocabularyDeletion,
  reset: resetMockUseVocabularyDeletion,
} = createOverrideableMock<UseVocabularyDeletionResult>(defaultMockResult);

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export default mockUseVocabularyDeletion;
