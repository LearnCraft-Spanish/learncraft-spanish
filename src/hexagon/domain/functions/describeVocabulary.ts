import type {
  Vocabulary,
  VocabularyPartOfSpeech,
} from '@learncraft-spanish/shared';

/** What the app tells people about a vocabulary item's grammar. */
export interface VocabularyDescription {
  /** Null when nobody has sorted the item yet */
  partOfSpeech: VocabularyPartOfSpeech | null;
  /** Mood and tense, then person, then an attached pronoun. Only verb forms have these Tags. */
  conjugation: string[];
  /** The item's other Tags, except the ones that explain an irregularity */
  tags: string[];
}

/** A verb Tag in the `type` group, but it describes the form, like person does. */
const ATTACHED_PRONOUN = 'Attached pronoun';

export function describeVocabulary(
  vocabulary: Vocabulary,
): VocabularyDescription {
  const moods: string[] = [];
  const persons: string[] = [];
  const attachedPronouns: string[] = [];
  const tags: string[] = [];

  for (const { name, tagGroup } of vocabulary.tags) {
    if (tagGroup === 'mood_tense') moods.push(name);
    else if (tagGroup === 'person') persons.push(name);
    else if (name === ATTACHED_PRONOUN) attachedPronouns.push(name);
    else if (tagGroup !== 'irregularity') tags.push(name);
  }

  return {
    partOfSpeech: vocabulary.partOfSpeech,
    conjugation: [...moods, ...persons, ...attachedPronouns],
    tags,
  };
}
