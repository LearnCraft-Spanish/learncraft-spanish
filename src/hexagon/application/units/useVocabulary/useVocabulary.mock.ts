import type { UseVocabularyResult } from '@application/units/useVocabulary/useVocabulary';
import {
  createMockVocabulary,
  createMockVocabularyList,
} from '@testing/factories/vocabularyFactories';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

// Default mock implementation matching the interface exactly
const defaultMockResult: UseVocabularyResult = {
  vocabulary: createMockVocabularyList(),
  loading: false,
  error: null,
  getById: (_id: string) => Promise.resolve(createMockVocabulary()),
};

// Create an overrideable mock with the default implementation
export const {
  mock: mockUseVocabulary,
  override: overrideMockUseVocabulary,
  reset: resetMockUseVocabulary,
} = createOverrideableMock<UseVocabularyResult>(defaultMockResult);

// Export default for global mocking
export default mockUseVocabulary;
