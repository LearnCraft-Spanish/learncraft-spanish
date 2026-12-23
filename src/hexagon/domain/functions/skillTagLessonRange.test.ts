import type { ReachableSkills, SkillTag } from '@learncraft-spanish/shared';
import {
  filterSkillTagsByReachability,
  isSkillTagReachable,
  toReachableSkillSets,
} from '@domain/functions/skillTagLessonRange';
import {
  CLUSTER_IDIOM_SKILL_TAG_KEY,
  SkillType,
} from '@learncraft-spanish/shared';
import { describe, expect, it } from 'vitest';

const vocabularyTag: SkillTag = {
  type: SkillType.Vocabulary,
  key: 'Vocabulary-1',
  name: 'por',
  descriptor: 'for',
  vocabularyId: 1,
  subcategoryName: 'Prepositions',
  frequency: null,
};

const idiomTag: SkillTag = {
  type: SkillType.Idiom,
  key: 'Idiom-57',
  name: 'por favor',
  vocabularyId: 57,
  subcategoryName: 'Idioms',
  frequency: null,
};

const partOfSpeechTag: SkillTag = {
  type: SkillType.PartOfSpeech,
  key: 'PartOfSpeech-Adverb',
  name: 'Adverb',
  partOfSpeech: 'Adverb',
};

const verbTag: SkillTag = {
  type: SkillType.Verb,
  key: 'Verb-1',
  name: 'ser',
  verbId: 1,
  verbTags: ['irregular'],
};

const grammarTag: SkillTag = {
  type: SkillType.Tag,
  key: 'Tag-Subjunctive present',
  name: 'Subjunctive present',
  tagId: 269,
  tagGroup: 'mood_tense',
  description: 'The present subjunctive: hable, tengas, vivamos.',
};

const clusterIdiomTag: SkillTag = {
  type: SkillType.ClusterIdiom,
  key: CLUSTER_IDIOM_SKILL_TAG_KEY,
  name: 'Cluster/Idiom',
};

const nothingReachable: ReachableSkills = {
  vocabularyIds: [],
  subcategoryIds: [],
  verbIds: [],
  conjugationTags: [],
  clusterIdiom: false,
  partsOfSpeech: [],
  tagIds: [],
};

function reachable(overrides: Partial<ReachableSkills>) {
  return toReachableSkillSets({ ...nothingReachable, ...overrides });
}

describe('isSkillTagReachable', () => {
  it('keeps a vocabulary tag whose vocabularyId is reachable', () => {
    expect(
      isSkillTagReachable(vocabularyTag, reachable({ vocabularyIds: [1, 2] })),
    ).toBe(true);
  });

  it('rejects a vocabulary tag whose vocabularyId is out of range', () => {
    expect(
      isSkillTagReachable(vocabularyTag, reachable({ vocabularyIds: [2, 3] })),
    ).toBe(false);
  });

  it('keeps an idiom tag whose vocabularyId is reachable', () => {
    expect(
      isSkillTagReachable(idiomTag, reachable({ vocabularyIds: [57] })),
    ).toBe(true);
  });

  it('rejects an idiom tag whose vocabularyId is out of range', () => {
    expect(
      isSkillTagReachable(idiomTag, reachable({ vocabularyIds: [1] })),
    ).toBe(false);
  });

  it('keeps a part of speech the range teaches', () => {
    expect(
      isSkillTagReachable(
        partOfSpeechTag,
        reachable({ partsOfSpeech: ['Adverb'] }),
      ),
    ).toBe(true);
  });

  it('rejects a part of speech the range does not teach', () => {
    expect(
      isSkillTagReachable(
        partOfSpeechTag,
        reachable({ partsOfSpeech: ['Noun'] }),
      ),
    ).toBe(false);
  });

  it('keeps a verb tag whose verb the range teaches', () => {
    expect(isSkillTagReachable(verbTag, reachable({ verbIds: [1] }))).toBe(
      true,
    );
  });

  it('rejects a verb tag whose verb the range does not teach', () => {
    expect(isSkillTagReachable(verbTag, reachable({ verbIds: [2] }))).toBe(
      false,
    );
  });

  it('keeps a Tag that something in the range has', () => {
    expect(isSkillTagReachable(grammarTag, reachable({ tagIds: [269] }))).toBe(
      true,
    );
  });

  it('rejects a Tag that nothing in the range has', () => {
    expect(isSkillTagReachable(grammarTag, reachable({ tagIds: [270] }))).toBe(
      false,
    );
  });

  it('keeps the cluster/idiom tag when the range teaches any cluster or idiom', () => {
    expect(
      isSkillTagReachable(clusterIdiomTag, reachable({ clusterIdiom: true })),
    ).toBe(true);
  });

  it('rejects the cluster/idiom tag when the range teaches none', () => {
    expect(
      isSkillTagReachable(clusterIdiomTag, reachable({ vocabularyIds: [57] })),
    ).toBe(false);
  });

  it.each([
    ['vocabulary', vocabularyTag],
    ['idiom', idiomTag],
    ['part of speech', partOfSpeechTag],
    ['verb', verbTag],
    ['Tag', grammarTag],
    ['cluster/idiom', clusterIdiomTag],
  ])('rejects a %s tag when nothing is reachable', (_label, tag) => {
    expect(
      isSkillTagReachable(tag, toReachableSkillSets(nothingReachable)),
    ).toBe(false);
  });
});

describe('filterSkillTagsByReachability', () => {
  const allTags: SkillTag[] = [
    vocabularyTag,
    idiomTag,
    partOfSpeechTag,
    verbTag,
    grammarTag,
    clusterIdiomTag,
  ];

  it('keeps only the tags the range can reach, across every tag type', () => {
    const result = filterSkillTagsByReachability(
      allTags,
      reachable({
        vocabularyIds: [1],
        verbIds: [1],
      }),
    );

    expect(result.map((tag) => tag.key)).toEqual(['Vocabulary-1', 'Verb-1']);
  });

  it('drops every tag when the range reaches nothing', () => {
    const result = filterSkillTagsByReachability(
      allTags,
      toReachableSkillSets(nothingReachable),
    );

    expect(result).toEqual([]);
  });

  it('keeps every tag when the range reaches every dimension', () => {
    const result = filterSkillTagsByReachability(
      allTags,
      reachable({
        vocabularyIds: [1, 57],
        partsOfSpeech: ['Adverb'],
        verbIds: [1],
        tagIds: [269],
        clusterIdiom: true,
      }),
    );

    expect(result).toHaveLength(allTags.length);
  });

  it('returns an empty list for an empty input', () => {
    expect(
      filterSkillTagsByReachability([], reachable({ vocabularyIds: [1] })),
    ).toEqual([]);
  });
});

describe('toReachableSkillSets', () => {
  it('turns each list into a lookup set and carries the cluster/idiom flag', () => {
    const sets = toReachableSkillSets({
      vocabularyIds: [1, 2],
      subcategoryIds: [10],
      verbIds: [200],
      conjugationTags: ['Infinitive'],
      clusterIdiom: true,
      partsOfSpeech: ['Adverb'],
      tagIds: [269],
    });

    expect(sets.vocabularyIds.has(2)).toBe(true);
    expect(sets.partsOfSpeech.has('Adverb')).toBe(true);
    expect(sets.verbIds.has(200)).toBe(true);
    expect(sets.tagIds.has(269)).toBe(true);
    expect(sets.vocabularyIds.has(3)).toBe(false);
    expect(sets.clusterIdiom).toBe(true);
  });
});
