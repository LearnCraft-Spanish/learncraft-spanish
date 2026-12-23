import type {
  ClusterIdiomSkillTag,
  IdiomSkillTag,
  PartOfSpeechSkillTag,
  SkillTag,
  TagSkillTag,
  VerbSkillTag,
  VocabularyPartOfSpeech,
  VocabularySkillTag,
} from '@learncraft-spanish/shared';
import { searchSkillTags } from '@domain/functions/skillTagSearch';
import {
  CLUSTER_IDIOM_SKILL_TAG_KEY,
  SkillType,
} from '@learncraft-spanish/shared';
import { describe, expect, it } from 'vitest';

function vocabularyTag({
  id,
  name,
  descriptor = `descriptor-${id}`,
  frequency = null,
}: {
  id: number;
  name: string;
  descriptor?: string;
  frequency?: number | null;
}): VocabularySkillTag {
  return {
    type: SkillType.Vocabulary,
    key: `Vocabulary-${id}`,
    name,
    descriptor,
    vocabularyId: id,
    subcategoryName: 'Prepositions',
    frequency,
  };
}

function idiomTag({
  id,
  name,
  descriptor,
  frequency = null,
}: {
  id: number;
  name: string;
  descriptor?: string;
  frequency?: number | null;
}): IdiomSkillTag {
  return {
    type: SkillType.Idiom,
    key: `Idiom-${id}`,
    name,
    descriptor,
    vocabularyId: id,
    subcategoryName: 'Adverbs',
    frequency,
  };
}

function partOfSpeechTag(
  partOfSpeech: VocabularyPartOfSpeech,
): PartOfSpeechSkillTag {
  return {
    type: SkillType.PartOfSpeech,
    key: `PartOfSpeech-${partOfSpeech}`,
    name: partOfSpeech,
    partOfSpeech,
  };
}

function grammarTag({
  id,
  name,
  description = `explanation-${id}`,
}: {
  id: number;
  name: string;
  description?: string;
}): TagSkillTag {
  return {
    type: SkillType.Tag,
    key: `Tag-${name}`,
    name,
    tagId: id,
    tagGroup: 'type',
    description,
  };
}

function verbTag({
  id,
  name,
  verbTags = [],
}: {
  id: number;
  name: string;
  verbTags?: string[];
}): VerbSkillTag {
  return {
    type: SkillType.Verb,
    key: `Verb-${id}`,
    name,
    verbId: id,
    verbTags,
  };
}

const clusterIdiomTag: ClusterIdiomSkillTag = {
  type: SkillType.ClusterIdiom,
  key: CLUSTER_IDIOM_SKILL_TAG_KEY,
  name: 'Cluster/Idiom',
};

const keysOf = (tags: SkillTag[]) => tags.map((tag) => tag.key);

describe('searchSkillTags', () => {
  describe('match tiers', () => {
    it('ranks an exact name match above a partial name match', () => {
      const tags = [
        vocabularyTag({ id: 2, name: 'porque' }),
        vocabularyTag({ id: 1, name: 'por' }),
      ];

      expect(keysOf(searchSkillTags(tags, 'por'))).toEqual([
        'Vocabulary-1',
        'Vocabulary-2',
      ]);
    });

    it('ranks a partial name match above an exact description match', () => {
      const tags = [
        verbTag({ id: 7, name: 'lavarse', verbTags: ['reflexive'] }),
        grammarTag({ id: 32, name: 'Reflexive pronoun' }),
      ];

      expect(keysOf(searchSkillTags(tags, 'reflexive'))).toEqual([
        'Tag-Reflexive pronoun',
        'Verb-7',
      ]);
    });

    it('ranks an exact description match above a partial description match', () => {
      const tags = [
        verbTag({ id: 8, name: 'poder', verbTags: ['irregular stem'] }),
        verbTag({ id: 7, name: 'ser', verbTags: ['irregular'] }),
      ];

      expect(keysOf(searchSkillTags(tags, 'irregular'))).toEqual([
        'Verb-7',
        'Verb-8',
      ]);
    });

    it('orders every tier together', () => {
      const tags = [
        grammarTag({ id: 5, name: 'Pronominal', description: 'irse por ahí' }),
        verbTag({ id: 4, name: 'poder', verbTags: ['porous stem'] }),
        verbTag({ id: 3, name: 'lavarse', verbTags: ['por'] }),
        vocabularyTag({ id: 2, name: 'porque' }),
        vocabularyTag({ id: 1, name: 'por' }),
      ];

      expect(keysOf(searchSkillTags(tags, 'por'))).toEqual([
        'Vocabulary-1',
        'Vocabulary-2',
        'Verb-3',
        'Verb-4',
        'Tag-Pronominal',
      ]);
    });

    it('gives a tag its best tier even when it matches on several', () => {
      // "reflexive" is both this verb's name substring and an exact verb tag;
      // the name match must win.
      const tags = [
        verbTag({ id: 7, name: 'otro', verbTags: ['reflexive'] }),
        verbTag({ id: 8, name: 'reflexive-ish', verbTags: ['reflexive'] }),
      ];

      expect(keysOf(searchSkillTags(tags, 'reflexive'))).toEqual([
        'Verb-8',
        'Verb-7',
      ]);
    });

    it('leads with the part of speech, then the Tags named after it', () => {
      const tags = [
        partOfSpeechTag('Adverb'),
        grammarTag({ id: 95, name: 'Time adverb, general' }),
        grammarTag({ id: 97, name: 'Place adverb, general' }),
      ];

      expect(keysOf(searchSkillTags(tags, 'adverb'))).toEqual([
        'PartOfSpeech-Adverb',
        'Tag-Time adverb, general',
        'Tag-Place adverb, general',
      ]);
    });

    it('ranks a word above a Tag that only mentions the term in its explanation', () => {
      const tags = [
        grammarTag({
          id: 275,
          name: '1st person singular (yo)',
          description: 'The form for yo, the speaker: hablo, tengo.',
        }),
        vocabularyTag({ id: 1, name: 'hablar', descriptor: 'to speak' }),
      ];

      expect(keysOf(searchSkillTags(tags, 'speak'))).toEqual([
        'Vocabulary-1',
        'Tag-1st person singular (yo)',
      ]);
    });

    it('drops tags that match neither name nor description', () => {
      const tags = [
        vocabularyTag({ id: 1, name: 'casa', descriptor: 'house' }),
        grammarTag({ id: 269, name: 'Subjunctive present' }),
      ];

      expect(searchSkillTags(tags, 'zzz')).toEqual([]);
    });

    it('ignores case and surrounding whitespace', () => {
      const tags = [vocabularyTag({ id: 1, name: 'Por' })];

      expect(keysOf(searchSkillTags(tags, '  POR  '))).toEqual([
        'Vocabulary-1',
      ]);
    });

    it('matches an idiom on its descriptor, and never on its subcategory', () => {
      const tags = [
        idiomTag({ id: 57, name: 'por favor', descriptor: 'please' }),
        idiomTag({ id: 58, name: 'para que' }),
      ];

      expect(keysOf(searchSkillTags(tags, 'please'))).toEqual(['Idiom-57']);
      expect(searchSkillTags(tags, 'Adverbs')).toEqual([]);
    });

    it.each(['idiom', 'cluster', 'Cluster/Idiom'])(
      'puts the cluster/idiom tag first when searching "%s"',
      (searchTerm) => {
        const tags = [
          idiomTag({
            id: 57,
            name: 'por favor',
            descriptor: 'please (idiom, cluster)',
            frequency: 1,
          }),
          clusterIdiomTag,
        ];

        expect(keysOf(searchSkillTags(tags, searchTerm))[0]).toBe(
          CLUSTER_IDIOM_SKILL_TAG_KEY,
        );
      },
    );
  });

  describe('frequency ordering', () => {
    it('orders vocabulary within a tier by ascending frequency', () => {
      const tags = [
        vocabularyTag({ id: 3, name: 'portal', frequency: 900 }),
        vocabularyTag({ id: 1, name: 'porque', frequency: 12 }),
        vocabularyTag({ id: 2, name: 'porción', frequency: 400 }),
      ];

      expect(keysOf(searchSkillTags(tags, 'por'))).toEqual([
        'Vocabulary-1',
        'Vocabulary-2',
        'Vocabulary-3',
      ]);
    });

    it('sorts tags with no frequency last', () => {
      const tags = [
        vocabularyTag({ id: 1, name: 'portal', frequency: null }),
        vocabularyTag({ id: 2, name: 'porque', frequency: 900 }),
      ];

      expect(keysOf(searchSkillTags(tags, 'por'))).toEqual([
        'Vocabulary-2',
        'Vocabulary-1',
      ]);
    });

    it('orders idioms and vocabulary together by frequency', () => {
      const tags = [
        vocabularyTag({ id: 1, name: 'porque', frequency: 500 }),
        idiomTag({ id: 57, name: 'por favor', frequency: 30 }),
      ];

      expect(keysOf(searchSkillTags(tags, 'por'))).toEqual([
        'Idiom-57',
        'Vocabulary-1',
      ]);
    });

    it('leads each tier with structural tags in catalog order', () => {
      // All three are partial name matches, so only the structural rule
      // separates them — a frequency of 1 does not promote the vocabulary tag.
      const tags = [
        vocabularyTag({ id: 1, name: 'porquería', frequency: 1 }),
        grammarTag({ id: 10, name: 'Porque group' }),
        verbTag({ id: 7, name: 'porquear' }),
      ];

      expect(keysOf(searchSkillTags(tags, 'porque'))).toEqual([
        'Tag-Porque group',
        'Verb-7',
        'Vocabulary-1',
      ]);
    });

    it('does not let the structural rule outrank match quality', () => {
      const tags = [
        grammarTag({ id: 10, name: 'Porque group' }),
        vocabularyTag({ id: 1, name: 'porque' }),
      ];

      expect(keysOf(searchSkillTags(tags, 'porque'))).toEqual([
        'Vocabulary-1',
        'Tag-Porque group',
      ]);
    });

    it('does not let frequency outrank match quality', () => {
      const tags = [
        vocabularyTag({ id: 2, name: 'porque', frequency: 1 }),
        vocabularyTag({ id: 1, name: 'por', frequency: 9000 }),
      ];

      expect(keysOf(searchSkillTags(tags, 'por'))).toEqual([
        'Vocabulary-1',
        'Vocabulary-2',
      ]);
    });

    it('keeps equal frequencies in catalog order', () => {
      const tags = [
        vocabularyTag({ id: 1, name: 'porta', frequency: 100 }),
        vocabularyTag({ id: 2, name: 'porte', frequency: 100 }),
      ];

      expect(keysOf(searchSkillTags(tags, 'por'))).toEqual([
        'Vocabulary-1',
        'Vocabulary-2',
      ]);
    });
  });

  describe('limit', () => {
    const manyTags = Array.from({ length: 30 }, (_, index) =>
      vocabularyTag({ id: index + 1, name: `porque-${index}` }),
    );

    it('returns at most 20 suggestions by default', () => {
      expect(searchSkillTags(manyTags, 'por')).toHaveLength(20);
    });

    it('honors an explicit limit', () => {
      expect(searchSkillTags(manyTags, 'por', { limit: 3 })).toHaveLength(3);
    });

    it('keeps the best matches when truncating', () => {
      const tags = [
        ...manyTags,
        vocabularyTag({ id: 999, name: 'por', frequency: 5 }),
      ];

      expect(searchSkillTags(tags, 'por', { limit: 1 })[0].key).toBe(
        'Vocabulary-999',
      );
    });
  });

  describe('empty input', () => {
    it('returns nothing for an empty search term', () => {
      expect(
        searchSkillTags([vocabularyTag({ id: 1, name: 'por' })], ''),
      ).toEqual([]);
    });

    it('returns nothing for a whitespace-only search term', () => {
      expect(
        searchSkillTags([vocabularyTag({ id: 1, name: 'por' })], '   '),
      ).toEqual([]);
    });

    it('returns nothing when there are no tags', () => {
      expect(searchSkillTags([], 'por')).toEqual([]);
    });

    it('does not mutate the input array order', () => {
      const tags = [
        vocabularyTag({ id: 2, name: 'porque', frequency: 900 }),
        vocabularyTag({ id: 1, name: 'por', frequency: 5 }),
      ];

      searchSkillTags(tags, 'por');

      expect(keysOf(tags)).toEqual(['Vocabulary-2', 'Vocabulary-1']);
    });
  });
});
