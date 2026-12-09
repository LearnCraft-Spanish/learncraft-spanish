import type { UseDeleteVocabularyMutationReturn } from '@application/queries/useDeleteVocabularyMutation';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

const defaultMockUseDeleteVocabularyMutation: UseDeleteVocabularyMutationReturn =
  {
    deleteVocabulary: (ids) => Promise.resolve(ids.length),
    deleting: false,
  };

export const {
  mock: mockUseDeleteVocabularyMutation,
  override: overrideMockUseDeleteVocabularyMutation,
  reset: resetMockUseDeleteVocabularyMutation,
} = createOverrideableMock<UseDeleteVocabularyMutationReturn>(
  defaultMockUseDeleteVocabularyMutation,
);

export default mockUseDeleteVocabularyMutation;
