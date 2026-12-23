import type {
  Vocabulary,
  VocabularyPartOfSpeech,
  VocabularyTagGroup,
} from '@learncraft-spanish/shared';

/** What the app tells people about a vocabulary item's grammar. */
export interface VocabularyDescription {
  /** Null when nobody has sorted the item yet */
  partOfSpeech: VocabularyPartOfSpeech | null;
  /** Mood and tense, then person, then an attached pronoun. Verb forms only. */
  conjugation: string[];
  /** The item's other Tags, except the ones that explain an irregularity */
  tags: string[];
}

/** A verb Tag in the `type` group, but it describes the form, like person does. */
const ATTACHED_PRONOUN = 'Attached pronoun';

const HIDDEN_TAG_GROUPS: ReadonlySet<VocabularyTagGroup> = new Set([
  'irregularity',
]);

export function describeVocabulary(
  vocabulary: Vocabulary,
): VocabularyDescription {
  const namesIn = (group: VocabularyTagGroup): string[] =>
    vocabulary.tags
      .filter((tag) => tag.tagGroup === group)
      .map((tag) => tag.name);

  const conjugation = [
    ...namesIn('mood_tense'),
    ...namesIn('person'),
    ...namesIn('type').filter((name) => name === ATTACHED_PRONOUN),
  ];

  return {
    partOfSpeech: vocabulary.partOfSpeech,
    conjugation,
    tags: vocabulary.tags
      .filter((tag) => !HIDDEN_TAG_GROUPS.has(tag.tagGroup))
      .map((tag) => tag.name)
      .filter((name) => !conjugation.includes(name)),
  };
}
