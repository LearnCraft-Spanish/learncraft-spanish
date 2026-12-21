import type {
  ExampleMaxFrequency,
  ExampleTechnical,
  ExampleWithVocabulary,
} from '@learncraft-spanish/shared';
import {
  exampleMaxFrequencySchema,
  exampleTechnicalSchema,
  exampleWithVocabularySchema,
} from '@learncraft-spanish/shared';
import { createZodListFactory } from '@testing/utils/factoryTools';

const factory = createZodListFactory(exampleWithVocabularySchema);
const technicalFactory = createZodListFactory(exampleTechnicalSchema);
const maxFrequencyFactory = createZodListFactory(exampleMaxFrequencySchema);

/**
 * Generated links don't match the generated vocabulary (and may repeat an
 * item, which the API never does). Unless the overrides set them, link each
 * of the example's items once, with no spelling.
 */
function withConsistentLinks<T extends ExampleWithVocabulary>(
  examples: T[],
  overrides?: Partial<T>,
): T[] {
  if (overrides?.vocabularyLinks) {
    return examples;
  }
  return examples.map((example) => ({
    ...example,
    vocabularyLinks: [...new Set(example.vocabulary.map((v) => v.id))].map(
      (vocabularyId) => ({ vocabularyId, spellingId: null }),
    ),
  }));
}

export const createMockExampleWithVocabularyList = (
  count?: number,
  overrides?: Partial<ExampleWithVocabulary>,
) => withConsistentLinks(factory(count, overrides), overrides);

export const createMockExampleTechnicalList = (
  count?: number,
  overrides?: Partial<ExampleTechnical>,
) => withConsistentLinks(technicalFactory(count, overrides), overrides);

export const createMockExampleMaxFrequencyList = (
  count?: number,
  overrides?: Partial<ExampleMaxFrequency>,
) => withConsistentLinks(maxFrequencyFactory(count, overrides), overrides);
