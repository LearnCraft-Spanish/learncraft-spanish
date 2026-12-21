import type {
  RowVocabularyLinks,
  VocabularyLinkView,
} from '@application/useCases/useExampleEditor';
import { RelatedVocabularyCell } from '@interface/components/ExampleEditorInterface/RelatedVocabularyCell';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  createMockSpelling,
  createMockVocabulary,
} from '@testing/factories/vocabularyFactories';
import { describe, expect, it, vi } from 'vitest';

// The tags and search box are VocabTagEditor's; this file is about the
// spelling choice modal, the notice and each link's Matched Spelling.
vi.mock('@interface/components/VocabTagEditor/VocabTagEditor', () => ({
  VocabTagEditor: ({
    selectedVocabularyIds,
  }: {
    selectedVocabularyIds: number[];
  }) => <div data-testid="tag-editor">{selectedVocabularyIds.join(',')}</div>,
}));

const amigos = createMockSpelling({ id: 11, value: 'amigos' });
const amiga = createMockSpelling({ id: 12, value: 'amiga' });
const amigo = createMockVocabulary({
  id: 1,
  word: 'amigo',
  spellings: [amigos, amiga],
});

function linkView(overrides: Partial<VocabularyLinkView> = {}) {
  return {
    vocabularyId: 1,
    spellingId: 11,
    vocabulary: amigo,
    spellingOptions: amigo.spellings,
    hasUnknownSpelling: false,
    warning: null,
    ...overrides,
  };
}

function renderCell(rowLinks: Partial<RowVocabularyLinks> = {}) {
  const handlers = {
    onVocabularyAdd: vi.fn(),
    onVocabularyRemove: vi.fn(),
    onSpellingChange: vi.fn(),
    onSpellingChoose: vi.fn(),
    onSpellingChoiceCancel: vi.fn(),
    onNoticeDismiss: vi.fn(),
  };
  render(
    <RelatedVocabularyCell
      rowLinks={{
        links: [],
        vocabularyIds: [],
        pendingChoice: null,
        notice: null,
        ...rowLinks,
      }}
      vocabularyList={[amigo]}
      rowId="row-7"
      {...handlers}
    />,
  );
  return handlers;
}

describe('relatedVocabularyCell', () => {
  it('shows each link’s Matched Spelling and lets the person change it', () => {
    const handlers = renderCell({
      links: [linkView()],
      vocabularyIds: [1],
    });

    const select = screen.getByRole('combobox', { name: 'amigo' });
    expect(select).toHaveValue('11');
    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual(['no spelling', 'amigos', 'amiga']);

    fireEvent.change(select, { target: { value: '12' } });
    expect(handlers.onSpellingChange).toHaveBeenCalledWith(1, 12);

    fireEvent.change(select, { target: { value: '' } });
    expect(handlers.onSpellingChange).toHaveBeenCalledWith(1, null);
  });

  it('shows "no spelling" for a link without one', () => {
    renderCell({ links: [linkView({ spellingId: null })] });

    expect(screen.getByRole('combobox', { name: 'amigo' })).toHaveValue('');
  });

  it('keeps an unknown spelling selectable so it is not silently changed', () => {
    renderCell({
      links: [linkView({ spellingId: 99, hasUnknownSpelling: true })],
    });

    expect(screen.getByRole('combobox', { name: 'amigo' })).toHaveValue('99');
    expect(
      screen.getByRole('option', { name: 'unknown spelling (id 99)' }),
    ).toBeInTheDocument();
  });

  it('shows a link’s warning', () => {
    renderCell({
      links: [
        linkView({
          warning:
            '"amigos" no longer appears in this Example. Pick another spelling?',
        }),
      ],
    });

    expect(screen.getByRole('note')).toHaveTextContent(
      '"amigos" no longer appears in this Example. Pick another spelling?',
    );
  });

  it('shows no spelling picker for an item missing from the list', () => {
    renderCell({ links: [linkView({ vocabulary: undefined })] });

    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('asks which spelling in a modal when several appear', () => {
    const handlers = renderCell({
      pendingChoice: {
        rowId: 'row-7',
        vocabularyId: 1,
        word: 'amigo',
        candidates: [amigos, amiga],
        sentence: [
          { text: 'Mis ', spellingId: null },
          { text: 'amigos', spellingId: 11 },
          { text: ' y mi ', spellingId: null },
          { text: 'amiga', spellingId: 12 },
        ],
      },
    });

    expect(
      screen.getByRole('dialog', { name: 'Which spelling of "amigo"?' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('group')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'amiga' }));
    expect(handlers.onSpellingChoose).toHaveBeenCalledWith(12);

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(handlers.onSpellingChoiceCancel).toHaveBeenCalled();
  });

  it('opens no modal when no choice is pending', () => {
    renderCell({ links: [linkView()], vocabularyIds: [1] });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('explains why an item was not added, until dismissed', () => {
    const handlers = renderCell({
      notice: 'This Example already links "amigo" through "amigos".',
    });

    expect(screen.getByRole('status')).toHaveTextContent(
      'This Example already links "amigo" through "amigos".',
    );
    fireEvent.click(screen.getByRole('button', { name: 'OK' }));
    expect(handlers.onNoticeDismiss).toHaveBeenCalled();
  });
});
