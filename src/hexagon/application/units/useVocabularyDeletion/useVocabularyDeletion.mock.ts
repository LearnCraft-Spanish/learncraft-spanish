import type { UseVocabularyDeletionResult } from '@application/units/useVocabularyDeletion/useVocabularyDeletion';
import { createMockVocabularyRelatedRecords } from '@testing/factories/vocabularyFactories';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

const defaultMockResult: UseVocabularyDeletionResult = {
  relatedRecords: createMockVocabularyRelatedRecords(),
  relatedRecordsLoading: false,
  relatedRecordsError: null,
  deleteVocabularyRecord: () => Promise.resolve(1),
};

export const {
  mock: mockUseVocabularyDeletion,
  override: overrideMockUseVocabularyDeletion,
  reset: resetMockUseVocabularyDeletion,
} = createOverrideableMock<UseVocabularyDeletionResult>(defaultMockResult);

export default mockUseVocabularyDeletion;
