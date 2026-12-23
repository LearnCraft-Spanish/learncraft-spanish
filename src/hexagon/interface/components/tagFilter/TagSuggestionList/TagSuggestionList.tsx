import type { UseSkillTagSearchReturnType } from '@application/units/useSkillTagSearch';
import type { SkillTag, TagSkillTag } from '@learncraft-spanish/shared';
import type { JSX } from 'react';
import { SkillType } from '@learncraft-spanish/shared';
import styles from './TagSuggestionList.module.scss';

export interface TagSuggestionListProps {
  suggestions: SkillTag[];
  onSelect: (tag: SkillTag) => void;
}

export function tagLabel(tag: SkillTag): string {
  return tag.type === SkillType.Subcategory ? tag.subcategory : tag.name;
}

function isConjugationTag(tag: TagSkillTag): boolean {
  return tag.tagGroup === 'mood_tense' || tag.tagGroup === 'person';
}

function tagGroupCategory(tag: TagSkillTag): string {
  switch (tag.tagGroup) {
    case 'mood_tense':
    case 'person':
      return 'conjugation';
    case 'verb_type':
      return 'verb type';
    case 'type':
    case 'meaning':
      return 'word group';
  }
}

export function tagCategory(tag: SkillTag): string {
  switch (tag.type) {
    case SkillType.Vocabulary:
      return 'vocabulary';
    case SkillType.Idiom:
      return 'idiom';
    case SkillType.Subcategory:
      return 'subcategory';
    case SkillType.Verb:
      return 'verb';
    case SkillType.Conjugation:
      return 'conjugation';
    case SkillType.ClusterIdiom:
      return 'group';
    case SkillType.PartOfSpeech:
      return 'part of speech';
    case SkillType.Tag:
      return tagGroupCategory(tag);
  }
}

/** The category as a heading: "Part of speech". */
export function tagCategoryTitle(tag: SkillTag): string {
  const category = tagCategory(tag);
  return `${category[0].toUpperCase()}${category.slice(1)}`;
}

/** Secondary line under the name — same field mapping as v1 TagFilter. */
export function tagDescriptor(tag: SkillTag): string | null {
  switch (tag.type) {
    case SkillType.Vocabulary: {
      const descriptor = tag.descriptor.trim();
      return descriptor.length > 0 ? descriptor : null;
    }
    case SkillType.Idiom: {
      const descriptor = tag.descriptor?.trim() ?? '';
      return descriptor.length > 0 ? descriptor : null;
    }
    case SkillType.Verb: {
      const joined = tag.verbTags.join(' - ').trim();
      return joined.length > 0 ? joined : null;
    }
    case SkillType.Tag:
      return tag.description;
    case SkillType.Subcategory:
    case SkillType.Conjugation:
    case SkillType.ClusterIdiom:
    case SkillType.PartOfSpeech:
      return null;
  }
}

/**
 * `updateTagSearchTerm` takes a DOM event target rather than a plain string,
 * so callers setting the term programmatically (clearing it, seeding it from
 * a click) fabricate a minimal fake one here rather than each repeating the
 * cast.
 */
export function setTagQuery(
  updateTagSearchTerm: UseSkillTagSearchReturnType['updateTagSearchTerm'],
  value: string,
): void {
  if (value.length > 0) {
    updateTagSearchTerm({ value } as HTMLInputElement);
    return;
  }
  updateTagSearchTerm();
}

function suggestionTypeClass(tag: SkillTag): string {
  switch (tag.type) {
    case SkillType.Vocabulary:
      return styles.suggestionVocabulary;
    case SkillType.Idiom:
    case SkillType.ClusterIdiom:
      return styles.suggestionIdiom;
    case SkillType.Subcategory:
    case SkillType.PartOfSpeech:
      return styles.suggestionGroup;
    case SkillType.Tag:
      return isConjugationTag(tag)
        ? styles.suggestionConjugation
        : styles.suggestionGroup;
    case SkillType.Verb:
      return styles.suggestionVerb;
    case SkillType.Conjugation:
      return styles.suggestionConjugation;
  }
}

/**
 * The tag search results sheet. Shared by the Flashcard Finder filter card
 * and custom quiz setup so a tag reads the same wherever it is searched.
 */
export function TagSuggestionList({
  suggestions,
  onSelect,
}: TagSuggestionListProps): JSX.Element {
  if (suggestions.length === 0) {
    return <div className={styles.noSuggestions}>No tags match that.</div>;
  }

  return (
    <ul className={styles.suggestions} role="listbox">
      {suggestions.map((tag) => {
        const descriptor = tagDescriptor(tag);
        return (
          <li key={tag.key}>
            <button
              type="button"
              className={`${styles.suggestion} ${suggestionTypeClass(tag)}`}
              role="option"
              onClick={() => onSelect(tag)}
            >
              <span className={styles.suggestionBody}>
                <span className={styles.suggestionName}>{tagLabel(tag)}</span>
                {descriptor !== null && (
                  <span className={styles.suggestionDescriptor} aria-hidden>
                    {descriptor}
                  </span>
                )}
              </span>
              <span className={styles.suggestionMeta}>{tagCategory(tag)}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
