import type {
  IdiomSkillTag,
  PartOfSpeechSkillTag,
  SkillTag,
  TagSkillTag,
  VerbSkillTag,
  VocabularySkillTag,
} from '@learncraft-spanish/shared';
import {
  filterToVocabularyTags,
  vocabularyIdFromSkillTag,
} from '@domain/functions/vocabularySkillTags';
import { SkillType } from '@learncraft-spanish/shared';
import { describe, expect, it } from 'vitest';

function vocabularyTag(id: number): VocabularySkillTag {
  return {
    type: SkillType.Vocabulary,
    key: `Vocabulary-${id}`,
    name: `word-${id}`,
    descriptor: `descriptor-${id}`,
    vocabularyId: id,
    subcategoryName: 'Prepositions',
    frequency: null,
  };
}

function idiomTag(id: number): IdiomSkillTag {
  return {
    type: SkillType.Idiom,
    key: `Idiom-${id}`,
    name: `idiom-${id}`,
    vocabularyId: id,
    subcategoryName: 'Adverbs',
    frequency: null,
  };
}

function partOfSpeechTag(): PartOfSpeechSkillTag {
  return {
    type: SkillType.PartOfSpeech,
    key: 'PartOfSpeech-Adverb',
    name: 'Adverb',
    partOfSpeech: 'Adverb',
  };
}

function verbTag(id: number): VerbSkillTag {
  return {
    type: SkillType.Verb,
    key: `Verb-${id}`,
    name: `verb-${id}`,
    verbId: id,
    verbTags: [],
  };
}

function grammarTag(name: string): TagSkillTag {
  return {
    type: SkillType.Tag,
    key: `Tag-${name}`,
    name,
    tagId: 269,
    tagGroup: 'mood_tense',
    description: `explains ${name}`,
  };
}

describe('vocabularyIdFromSkillTag', () => {
  it('returns vocabularyId for Vocabulary tags', () => {
    expect(vocabularyIdFromSkillTag(vocabularyTag(42))).toBe(42);
  });

  it('returns vocabularyId for Idiom tags', () => {
    expect(vocabularyIdFromSkillTag(idiomTag(7))).toBe(7);
  });

  it('returns null for structural tags', () => {
    expect(vocabularyIdFromSkillTag(partOfSpeechTag())).toBeNull();
    expect(vocabularyIdFromSkillTag(verbTag(2))).toBeNull();
    expect(vocabularyIdFromSkillTag(grammarTag('present'))).toBeNull();
  });
});

describe('filterToVocabularyTags', () => {
  it('keeps Vocabulary and Idiom tags and drops structural ones', () => {
    const tags: SkillTag[] = [
      vocabularyTag(1),
      partOfSpeechTag(),
      idiomTag(3),
      verbTag(4),
      grammarTag('past'),
    ];

    expect(filterToVocabularyTags(tags)).toEqual([
      vocabularyTag(1),
      idiomTag(3),
    ]);
  });

  it('returns an empty array when nothing qualifies', () => {
    expect(filterToVocabularyTags([partOfSpeechTag(), verbTag(2)])).toEqual([]);
  });
});
