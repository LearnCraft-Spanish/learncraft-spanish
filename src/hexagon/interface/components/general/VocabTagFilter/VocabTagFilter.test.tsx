import type { SkillTag } from '@learncraft-spanish/shared';
import {
  SelectedTags,
  TagFilter,
} from '@interface/components/general/VocabTagFilter';
import { SkillType } from '@learncraft-spanish/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

// The suggestions show only while the menu is open
vi.mock('@interface/hooks/useContextualMenu', () => ({
  useContextualMenu: () => ({
    contextual: 'tagSuggestionBox',
    setContextualRef: vi.fn(),
    openContextual: vi.fn(),
  }),
}));

const adverb: SkillTag = {
  type: SkillType.PartOfSpeech,
  key: 'PartOfSpeech-Adverb',
  name: 'Adverb',
  partOfSpeech: 'Adverb',
};

const pronominal: SkillTag = {
  type: SkillType.Tag,
  key: 'Tag-Pronominal',
  name: 'Pronominal',
  tagId: 286,
  tagGroup: 'verb_type',
  description: 'A verb used with a pronoun: irse, quejarse.',
};

describe('tagFilter', () => {
  it('suggests parts of speech and Tags, and adds the one picked', async () => {
    const user = userEvent.setup();
    const addTag = vi.fn();
    const removeTagFromSuggestions = vi.fn();
    render(
      <TagFilter
        searchTerm="a"
        updateSearchTerm={vi.fn()}
        searchResults={[adverb, pronominal]}
        addTag={addTag}
        removeTagFromSuggestions={removeTagFromSuggestions}
      />,
    );

    expect(screen.getByText('Part of speech')).toBeInTheDocument();
    expect(screen.getByText('Verb type')).toBeInTheDocument();
    expect(
      screen.getByText('A verb used with a pronoun: irse, quejarse.'),
    ).toBeInTheDocument();

    await user.click(screen.getByText('Pronominal'));

    expect(addTag).toHaveBeenCalledWith('Tag-Pronominal');
    expect(removeTagFromSuggestions).toHaveBeenCalledWith('Tag-Pronominal');
  });
});

describe('selectedTags', () => {
  it('marks a Tag outside the lesson range, and removes the one clicked', async () => {
    const user = userEvent.setup();
    const removeTag = vi.fn();
    render(
      <SelectedTags
        skillTags={[adverb, pronominal]}
        outOfRangeTagKeys={['Tag-Pronominal']}
        removeTag={removeTag}
      />,
    );

    expect(screen.getAllByText('Outside lesson range')).toHaveLength(1);

    await user.click(screen.getByText('Adverb'));

    expect(removeTag).toHaveBeenCalledWith('PartOfSpeech-Adverb');
  });
});
