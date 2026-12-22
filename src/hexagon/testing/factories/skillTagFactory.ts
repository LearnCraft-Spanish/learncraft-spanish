import type { SkillTag, VocabularySkillTag } from '@learncraft-spanish/shared';
import {
  SkillTagSchema,
  VocabularySkillTagSchema,
} from '@learncraft-spanish/shared';
import { createZodListFactory } from '@testing/utils/factoryTools';

const factory = createZodListFactory(SkillTagSchema);

export const createMockSkillTagList = (
  count?: number,
  overrides?: Partial<SkillTag>,
) => factory(count, overrides);

const vocabularyTagFactory = createZodListFactory(VocabularySkillTagSchema);

/** Vocabulary tags only, for tests that set `Vocabulary-<id>` keys. */
export const createMockVocabularySkillTagList = (
  count?: number,
  overrides?: Partial<VocabularySkillTag>,
) => vocabularyTagFactory(count, overrides);
