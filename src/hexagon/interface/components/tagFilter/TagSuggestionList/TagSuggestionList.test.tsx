import type { FilterableTagGroup, SkillTag } from '@learncraft-spanish/shared';
import {
  setTagQuery,
  tagCategory,
  tagCategoryTitle,
  tagDescriptor,
  tagLabel,
  TagSuggestionList,
} from '@interface/components/tagFilter/TagSuggestionList/TagSuggestionList';
import {
  CLUSTER_IDIOM_SKILL_TAG_KEY,
  SkillType,
} from '@learncraft-spanish/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

const por: SkillTag = {
  type: SkillType.Vocabulary,
  key: 'Vocabulary-1',
  name: 'por',
  descriptor: 'for',
  vocabularyId: 1,
  subcategoryName: 'Prepositions',
  frequency: 10,
};

const blankDescriptor: SkillTag = {
  ...por,
  key: 'Vocabulary-2',
  descriptor: '   ',
};

const poner: SkillTag = {
  type: SkillType.Verb,
  key: 'Verb-7',
  name: 'poner',
  verbId: 7,
  verbTags: ['irregular', 'stem'],
};

const porFin: SkillTag = {
  type: SkillType.Idiom,
  key: 'Idiom-60',
  name: 'por fin',
  descriptor: 'finally',
  vocabularyId: 60,
  subcategoryName: 'Adverbs',
  frequency: null,
};

const clusterIdiom: SkillTag = {
  type: SkillType.ClusterIdiom,
  key: CLUSTER_IDIOM_SKILL_TAG_KEY,
  name: 'Cluster/Idiom',
};

const adverb: SkillTag = {
  type: SkillType.PartOfSpeech,
  key: 'PartOfSpeech-Adverb',
  name: 'Adverb',
  partOfSpeech: 'Adverb',
};

const subjunctive: SkillTag = {
  type: SkillType.Tag,
  key: 'Tag-Subjunctive present',
  name: 'Subjunctive present',
  tagId: 269,
  tagGroup: 'mood_tense',
  description: 'The present subjunctive: hable, tengas, vivamos.',
};

describe('tag suggestion copy', () => {
  it('labels a vocabulary tag with its name, descriptor, and category', () => {
    expect(tagLabel(por)).toBe('por');
    expect(tagDescriptor(por)).toBe('for');
    expect(tagCategory(por)).toBe('vocabulary');
  });

  it('describes an idiom by its descriptor, not its subcategory', () => {
    expect(tagDescriptor(porFin)).toBe('finally');
    expect(tagDescriptor({ ...porFin, descriptor: undefined })).toBeNull();
    expect(tagCategory(porFin)).toBe('idiom');
  });

  it('labels the cluster/idiom tag as a group with no descriptor', () => {
    expect(tagLabel(clusterIdiom)).toBe('Cluster/Idiom');
    expect(tagDescriptor(clusterIdiom)).toBeNull();
    expect(tagCategory(clusterIdiom)).toBe('group');
  });

  it('joins verb tags for the descriptor line', () => {
    expect(tagDescriptor(poner)).toBe('irregular - stem');
    expect(tagCategory(poner)).toBe('verb');
  });

  it('labels a part of speech, with no descriptor', () => {
    expect(tagLabel(adverb)).toBe('Adverb');
    expect(tagDescriptor(adverb)).toBeNull();
    expect(tagCategory(adverb)).toBe('part of speech');
    expect(tagCategoryTitle(adverb)).toBe('Part of speech');
  });

  it('describes a Tag by its explanation', () => {
    expect(tagLabel(subjunctive)).toBe('Subjunctive present');
    expect(tagDescriptor(subjunctive)).toBe(
      'The present subjunctive: hable, tengas, vivamos.',
    );
  });

  it.each<[FilterableTagGroup, string]>([
    ['mood_tense', 'conjugation'],
    ['person', 'conjugation'],
    ['verb_type', 'verb type'],
    ['type', 'word group'],
    ['meaning', 'word group'],
  ])('labels a Tag in the group %s as a %s', (tagGroup, category) => {
    expect(tagCategory({ ...subjunctive, tagGroup })).toBe(category);
  });

  it('drops a descriptor that is only whitespace', () => {
    expect(tagDescriptor(blankDescriptor)).toBeNull();
  });

  it('writes a search term into the tag-search callback, and clears it with no argument', () => {
    const updateTagSearchTerm = vi.fn();

    setTagQuery(updateTagSearchTerm, 'por');
    setTagQuery(updateTagSearchTerm, '');

    expect(updateTagSearchTerm).toHaveBeenNthCalledWith(1, { value: 'por' });
    expect(updateTagSearchTerm).toHaveBeenNthCalledWith(2);
  });
});

describe('tagSuggestionList', () => {
  it('says when nothing matches', () => {
    render(<TagSuggestionList suggestions={[]} onSelect={vi.fn()} />);

    expect(screen.getByText('No tags match that.')).toBeInTheDocument();
  });

  it('selects the tag that was clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<TagSuggestionList suggestions={[por]} onSelect={onSelect} />);

    await user.click(screen.getByRole('option', { name: /por/ }));

    expect(onSelect).toHaveBeenCalledWith(por);
  });
});
