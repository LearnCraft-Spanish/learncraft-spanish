import type {
  VocabularyTag,
  VocabularyTagGroup,
} from '@learncraft-spanish/shared';
import { describeVocabulary } from '@domain/functions/describeVocabulary';
import { createMockVocabulary } from '@testing/factories/vocabularyFactories';
import { describe, expect, it } from 'vitest';

function tag(name: string, tagGroup: VocabularyTagGroup): VocabularyTag {
  return {
    id: 1,
    name,
    description: name,
    partOfSpeech: null,
    tagGroup,
    appliesWhen: 'any',
  };
}

describe('describeVocabulary', () => {
  it('puts mood and tense, person, then attached pronoun in the conjugation, whatever order they arrive in', () => {
    const digame = createMockVocabulary({
      type: 'verb',
      partOfSpeech: 'Verb',
      tags: [
        tag('Attached pronoun', 'type'),
        tag('3rd person singular (él, ella, usted)', 'person'),
        tag('Transitive', 'verb_type'),
        tag('Imperative', 'mood_tense'),
      ],
    });

    expect(describeVocabulary(digame)).toEqual({
      partOfSpeech: 'Verb',
      conjugation: [
        'Imperative',
        '3rd person singular (él, ella, usted)',
        'Attached pronoun',
      ],
      tags: ['Transitive'],
    });
  });

  it('leaves out irregularity Tags', () => {
    const tengo = createMockVocabulary({
      type: 'verb',
      tags: [
        tag('-go yo form', 'irregularity'),
        tag('Indicative present', 'mood_tense'),
      ],
    });

    const { conjugation, tags } = describeVocabulary(tengo);
    expect(conjugation).toEqual(['Indicative present']);
    expect(tags).toEqual([]);
  });

  it.each<[string, VocabularyTagGroup]>([
    ['Plural adds -es', 'plural'],
    ['Collective noun', 'meaning'],
    ['Direct object pronoun', 'type'],
  ])('shows %s as a Tag, not as conjugation', (name, group) => {
    const { conjugation, tags } = describeVocabulary(
      createMockVocabulary({ type: 'nonverb', tags: [tag(name, group)] }),
    );
    expect(conjugation).toEqual([]);
    expect(tags).toEqual([name]);
  });

  it('describes an item with no part of speech and no Tags', () => {
    expect(
      describeVocabulary(
        createMockVocabulary({
          type: 'nonverb',
          partOfSpeech: null,
          subcategory: null,
          tags: [],
        }),
      ),
    ).toEqual({ partOfSpeech: null, conjugation: [], tags: [] });
  });
});
