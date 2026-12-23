// test/factories/vocabulary.ts
import { SpellingSchema, VocabularySchema } from '@learncraft-spanish/shared';
import {
  createZodFactory,
  createZodListFactory,
} from '@testing/utils/factoryTools';

export const createMockVocabulary = createZodFactory(VocabularySchema);
export const createMockVocabularyList = createZodListFactory(VocabularySchema);

export const createMockSpelling = createZodFactory(SpellingSchema);
