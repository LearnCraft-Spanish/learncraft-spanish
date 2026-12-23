import type { TagMatchedSpelling } from '@domain/functions/matchedSpelling';
import type {
  Vocabulary,
  VocabularyTag,
  VocabularyTagGroup,
} from '@learncraft-spanish/shared';
import { mockUseLessonPopup } from '@application/units/useLessonPopup.mock';
import { tagMatchedSpelling } from '@domain/functions/matchedSpelling';
import VocabTagContainer from '@interface/components/VocabTagDetails/VocabTagContainer';
import { render, screen } from '@testing-library/react';
import {
  createMockSpelling,
  createMockVocabulary,
} from '@testing/factories/vocabularyFactories';
import { describe, expect, it, vi } from 'vitest';

const EXAMPLE_ID = 7;

const ser: Vocabulary = createMockVocabulary({
  id: 2,
  word: 'ser',
  spellings: [
    createMockSpelling({ id: 20, value: 'es', usageNote: 'Third person' }),
    createMockSpelling({ id: 21, value: 'soy', usageNote: null }),
  ],
});

/** Render the tag with its details open. */
function renderOpenTag(
  matchedSpelling: TagMatchedSpelling | undefined,
  showNoSpelling?: boolean,
  vocabulary: Vocabulary = ser,
) {
  return render(
    <VocabTagContainer
      exampleId={EXAMPLE_ID}
      vocabulary={vocabulary}
      openContextual={vi.fn()}
      contextual={`vocabInfo-${EXAMPLE_ID}-${vocabulary.id}`}
      closeContextual={vi.fn()}
      lessonPopup={mockUseLessonPopup().lessonPopup}
      handleSelect={vi.fn()}
      isSelected
      matchedSpelling={matchedSpelling}
      showNoSpelling={showNoSpelling}
    />,
  );
}

describe('vocabTagContainer Matched Spelling', () => {
  it('shows the Spelling and its usage note', () => {
    renderOpenTag(
      tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: 20 }]),
    );

    expect(screen.getByText('Spelling: es')).toBeInTheDocument();
    expect(screen.getByText('Usage note: Third person')).toBeInTheDocument();
  });

  it('leaves out the usage-note row when the Spelling has none', () => {
    renderOpenTag(
      tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: 21 }]),
    );

    expect(screen.getByText('Spelling: soy')).toBeInTheDocument();
    expect(screen.queryByText(/Usage note/)).not.toBeInTheDocument();
  });

  it('says no spelling is selected in the editor', () => {
    renderOpenTag(
      tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: null }]),
      true,
    );

    expect(screen.getByText('No spelling selected')).toBeInTheDocument();
    expect(screen.queryByText(/^Spelling:/)).not.toBeInTheDocument();
  });

  it('hides the spelling rows for a link without a spelling outside the editor', () => {
    renderOpenTag(
      tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: null }]),
    );

    expect(
      screen.queryByText(/^(Spelling:|No spelling selected)/),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/Usage note/)).not.toBeInTheDocument();
  });

  it.each([true, false])(
    'shows nothing for a spelling id the item does not have (editor: %s)',
    (showNoSpelling) => {
      renderOpenTag(
        tagMatchedSpelling(ser, [{ vocabularyId: 2, spellingId: 999 }]),
        showNoSpelling,
      );

      expect(
        screen.queryByText(/^(Spelling:|No spelling selected)/),
      ).not.toBeInTheDocument();
      expect(screen.queryByText(/Usage note/)).not.toBeInTheDocument();
    },
  );

  it('shows no spelling rows when the caller has no links', () => {
    renderOpenTag(undefined);

    expect(screen.getByRole('heading', { name: 'ser' })).toBeInTheDocument();
    expect(
      screen.queryByText(/^(Spelling:|No spelling selected)/),
    ).not.toBeInTheDocument();
  });
});

describe('vocabTagContainer grammar', () => {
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

  it('shows a verb form its infinitive, conjugation and Tags', () => {
    const verb = createMockVocabulary({
      type: 'verb',
      verb: { id: 1, infinitive: 'tener' },
      partOfSpeech: 'Verb',
      tags: [
        tag('Indicative present', 'mood_tense'),
        tag('-go yo form', 'irregularity'),
        tag('Transitive', 'verb_type'),
      ],
    });
    renderOpenTag(undefined, false, verb);

    expect(screen.getByText('Part of Speech: Verb')).toBeInTheDocument();
    expect(screen.getByText('Verb Infinitive: tener')).toBeInTheDocument();
    expect(
      screen.getByText('Conjugation: Indicative present'),
    ).toBeInTheDocument();
    expect(screen.getByText('Tags: Transitive')).toBeInTheDocument();
  });

  it('leaves out the lines an item has nothing for', () => {
    renderOpenTag(
      undefined,
      false,
      createMockVocabulary({
        type: 'nonverb',
        partOfSpeech: null,
        subcategory: null,
        tags: [],
      }),
    );

    expect(
      screen.queryByText(
        /^(Part of Speech|Category|Verb Infinitive|Conjugation|Tags):/,
      ),
    ).not.toBeInTheDocument();
  });
});
