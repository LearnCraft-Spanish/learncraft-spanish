import type { VocabularyPort } from '@application/ports/vocabularyPort';
import {
  createMockVocabulary,
  createMockVocabularyList,
} from '@testing/factories/vocabularyFactories';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

// Create a default mock implementation matching the port exactly
const defaultMockAdapter: VocabularyPort = {
  getVocabulary: () => Promise.resolve(createMockVocabularyList()),
  getVocabularyById: (id) => Promise.resolve(createMockVocabulary({ id })),
  getVocabularyCount: () => Promise.resolve(1),
};

// Create an overrideable mock with the default implementation
export const {
  mock: mockVocabularyAdapter,
  override: overrideMockVocabularyAdapter,
  reset: resetMockVocabularyAdapter,
} = createOverrideableMock<VocabularyPort>(defaultMockAdapter);

// Export the default mock for global mocking
export default mockVocabularyAdapter;
