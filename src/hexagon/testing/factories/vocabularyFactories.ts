// test/factories/vocabulary.ts
import {
  CreateNonVerbVocabularySchema,
  CreateVerbSchema,
  SpellingSchema,
  VocabularyRelatedRecordsSchema,
  VocabularySchema,
} from '@learncraft-spanish/shared';
import {
  createZodFactory,
  createZodListFactory,
} from '@testing/utils/factoryTools';

export const createMockVocabulary = createZodFactory(VocabularySchema);
export const createMockVocabularyList = createZodListFactory(VocabularySchema);

export const createMockSpelling = createZodFactory(SpellingSchema);

export const createMockCreateNonVerbVocabulary = createZodFactory(
  CreateNonVerbVocabularySchema,
);
export const createMockCreateNonVerbVocabularyList = createZodListFactory(
  CreateNonVerbVocabularySchema,
);

export const createMockCreateVerb = createZodFactory(CreateVerbSchema);
export const createMockCreateVerbList = createZodListFactory(CreateVerbSchema);

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const createMockVocabularyRelatedRecords = createZodFactory(
  VocabularyRelatedRecordsSchema,
);
