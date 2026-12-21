import type { RowVocabularyLinks } from '@application/useCases/useExampleEditor';
import {
  createMockExampleEditorRow,
  mockExampleEditorColumns,
  mockUseExampleEditor,
  overrideMockUseExampleEditor,
  resetMockUseExampleEditor,
} from '@application/useCases/useExampleEditor/useExampleEditor.mock';
import { ExampleEditor } from '@interface/components/ExampleEditorInterface/ExampleEditor';
import { fireEvent, render, screen } from '@testing-library/react';
import {
  createMockSpelling,
  createMockVocabulary,
} from '@testing/factories/vocabularyFactories';
import MockAllProviders from 'mocks/Providers/MockAllProviders';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@application/useCases/useExampleEditor', () => ({
  useExampleEditor: () => mockUseExampleEditor(),
}));

const spanishAudioUrl = 'https://example.com/ex1la.mp3';
const englishAudioUrl = 'https://example.com/ex1en.mp3';

/** Overrides the use case with the given rows and a recording cell-change handler. */
function setRows(rows: ReturnType<typeof createMockExampleEditorRow>[]) {
  const onCellChange = vi.fn<(r: string, c: string, v: string) => void>();
  overrideMockUseExampleEditor({
    tableProps: {
      rows,
      columns: mockExampleEditorColumns,
      dirtyRowIds: new Set(),
      validationErrors: {},
      onCellChange,
      hasUnsavedChanges: false,
      isLoading: false,
      isSaving: false,
      isValid: true,
    },
  });
  return onCellChange;
}

function renderEditor(
  setHasUnsavedEditedExamples: (value: boolean) => void = vi.fn(),
) {
  return render(
    <MockAllProviders>
      <ExampleEditor
        setHasUnsavedEditedExamples={setHasUnsavedEditedExamples}
      />
    </MockAllProviders>,
  );
}

describe('exampleEditor', () => {
  beforeEach(() => {
    resetMockUseExampleEditor();
  });

  describe('table', () => {
    it('shows each example under labelled columns', () => {
      setRows([
        createMockExampleEditorRow(4, {
          spanish: 'Hola amigo',
          english: 'Hello friend',
        }),
      ]);
      renderEditor();

      expect(
        screen.getByRole('heading', { name: 'Example Editor' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('columnheader', { name: 'Related Vocabulary' }),
      ).toBeInTheDocument();
      expect(
        screen.getByRole('columnheader', { name: 'Spanish Audio' }),
      ).toBeInTheDocument();
      expect(screen.getByLabelText('Spanish')).toHaveValue('Hola amigo');
      expect(screen.getByLabelText('English')).toHaveValue('Hello friend');
    });

    it('reports an edit to the spanish text for the row that was edited', () => {
      const onCellChange = setRows([
        createMockExampleEditorRow(1),
        createMockExampleEditorRow(2),
      ]);
      renderEditor();

      fireEvent.change(screen.getAllByLabelText('Spanish')[1], {
        target: { value: 'Texto nuevo' },
      });

      expect(onCellChange).toHaveBeenCalledTimes(1);
      expect(onCellChange).toHaveBeenCalledWith(
        'row-2',
        'spanish',
        'Texto nuevo',
      );
    });

    it('hands saving and discarding to the use case', () => {
      const onSave = vi.fn(async () => {});
      const onDiscard = vi.fn();
      overrideMockUseExampleEditor({
        tableProps: {
          ...mockUseExampleEditor().tableProps,
          hasUnsavedChanges: true,
          onSave,
          onDiscard,
        },
      });
      renderEditor();

      fireEvent.click(screen.getByRole('button', { name: 'Save' }));
      fireEvent.click(screen.getByRole('button', { name: 'Discard' }));

      expect(onSave).toHaveBeenCalledTimes(1);
      expect(onDiscard).toHaveBeenCalledTimes(1);
    });
  });

  describe('save error', () => {
    it('shows the error message when saving failed', () => {
      overrideMockUseExampleEditor({ saveError: new Error('Network down') });
      renderEditor();

      expect(
        screen.getByText('Error saving: Network down'),
      ).toBeInTheDocument();
    });

    it('shows no error message when there is no save error', () => {
      renderEditor();

      expect(screen.queryByText(/Error saving/)).not.toBeInTheDocument();
    });
  });

  describe('unsaved changes', () => {
    it('tells the parent there are no unsaved examples when nothing changed', () => {
      const setHasUnsavedEditedExamples = vi.fn();
      renderEditor(setHasUnsavedEditedExamples);

      expect(setHasUnsavedEditedExamples).toHaveBeenLastCalledWith(false);
    });

    it('tells the parent when there are unsaved examples', () => {
      overrideMockUseExampleEditor({
        tableProps: {
          ...mockUseExampleEditor().tableProps,
          hasUnsavedChanges: true,
        },
      });
      const setHasUnsavedEditedExamples = vi.fn();
      renderEditor(setHasUnsavedEditedExamples);

      expect(setHasUnsavedEditedExamples).toHaveBeenLastCalledWith(true);
    });

    it('treats a missing unsaved-changes flag as no unsaved examples', () => {
      overrideMockUseExampleEditor({
        tableProps: {
          ...mockUseExampleEditor().tableProps,
          hasUnsavedChanges: undefined,
        },
      });
      const setHasUnsavedEditedExamples = vi.fn();
      renderEditor(setHasUnsavedEditedExamples);

      expect(setHasUnsavedEditedExamples).toHaveBeenLastCalledWith(false);
    });

    it('updates the parent when the unsaved state changes', () => {
      const setHasUnsavedEditedExamples = vi.fn();
      const { rerender } = renderEditor(setHasUnsavedEditedExamples);
      expect(setHasUnsavedEditedExamples).toHaveBeenLastCalledWith(false);

      overrideMockUseExampleEditor({
        tableProps: {
          ...mockUseExampleEditor().tableProps,
          hasUnsavedChanges: true,
        },
      });
      rerender(
        <MockAllProviders>
          <ExampleEditor
            setHasUnsavedEditedExamples={setHasUnsavedEditedExamples}
          />
        </MockAllProviders>,
      );

      expect(setHasUnsavedEditedExamples).toHaveBeenLastCalledWith(true);
    });
  });

  describe('audio columns', () => {
    it('plays audio only for rows that have audio urls', () => {
      setRows([
        createMockExampleEditorRow(1, {
          hasAudio: 'true',
          spanishAudio: spanishAudioUrl,
          englishAudio: englishAudioUrl,
        }),
        createMockExampleEditorRow(2),
      ]);
      renderEditor();

      expect(screen.getAllByLabelText('Play/Pause')).toHaveLength(2);
    });

    it('reports audio load failures and successes by row and audio column', () => {
      overrideMockUseExampleEditor({
        audioErrorHandlers: {
          onAudioError: vi.fn(),
          onAudioSuccess: vi.fn(),
        },
      });
      const { audioErrorHandlers } = mockUseExampleEditor();
      setRows([
        createMockExampleEditorRow(1, {
          hasAudio: 'true',
          spanishAudio: spanishAudioUrl,
          englishAudio: englishAudioUrl,
        }),
      ]);
      const { container } = renderEditor();
      const [spanishAudio, englishAudio] = Array.from(
        container.querySelectorAll('audio'),
      );

      fireEvent.error(spanishAudio);
      fireEvent.canPlay(englishAudio);

      expect(audioErrorHandlers.onAudioError).toHaveBeenCalledTimes(1);
      expect(audioErrorHandlers.onAudioError).toHaveBeenCalledWith(
        'row-1',
        'spanishAudio',
      );
      expect(audioErrorHandlers.onAudioSuccess).toHaveBeenCalledTimes(1);
      expect(audioErrorHandlers.onAudioSuccess).toHaveBeenCalledWith(
        'row-1',
        'englishAudio',
      );
    });
  });

  describe('related vocabulary column', () => {
    const amigos = createMockSpelling({ id: 11, value: 'amigos' });
    const amiga = createMockSpelling({ id: 12, value: 'amiga' });
    const amigo = createMockVocabulary({
      id: 1,
      word: 'amigo',
      descriptor: 'friend',
      type: 'nonverb',
      spellings: [amigos, amiga],
    });
    const casa = createMockVocabulary({
      id: 3,
      word: 'casa',
      descriptor: 'house',
      type: 'nonverb',
      spellings: [],
    });

    function linksFor(
      vocabulary: ReturnType<typeof createMockVocabulary>,
      spellingId: number | null,
    ): RowVocabularyLinks {
      return {
        vocabularyIds: [vocabulary.id],
        links: [
          {
            vocabularyId: vocabulary.id,
            spellingId,
            vocabulary,
            spellingOptions: vocabulary.spellings,
            hasUnknownSpelling: false,
            warning: null,
          },
        ],
        pendingChoice: null,
        notice: null,
      };
    }

    /** Two rows: row-1 links "amigo" through "amigos", row-2 links "casa". */
    function setTwoRowsWithLinks() {
      const addVocabulary = vi.fn();
      const removeVocabulary = vi.fn();
      const setLinkSpelling = vi.fn();
      setRows([createMockExampleEditorRow(1), createMockExampleEditorRow(2)]);
      overrideMockUseExampleEditor({
        vocabularyLinks: {
          ...mockUseExampleEditor().vocabularyLinks,
          vocabularyList: [amigo, casa],
          linksByRowId: {
            'row-1': linksFor(amigo, 11),
            'row-2': linksFor(casa, null),
          },
          addVocabulary,
          removeVocabulary,
          setLinkSpelling,
        },
      });
      return { addVocabulary, removeVocabulary, setLinkSpelling };
    }

    it('shows each example’s own links', () => {
      setTwoRowsWithLinks();
      renderEditor();

      expect(screen.getAllByRole('combobox', { name: 'amigo' })).toHaveLength(
        1,
      );
      expect(screen.getAllByRole('combobox', { name: 'casa' })).toHaveLength(1);
      expect(
        screen.getAllByRole('button', { name: 'Remove vocabulary' }),
      ).toHaveLength(2);
    });

    it('adds a picked vocabulary item to the example whose cell was used', () => {
      const { addVocabulary } = setTwoRowsWithLinks();
      renderEditor();

      const [, secondSearch] = screen.getAllByPlaceholderText(
        'Search vocabulary...',
      );
      fireEvent.change(secondSearch, { target: { value: 'ami' } });
      fireEvent.click(screen.getByText('friend'));

      expect(addVocabulary).toHaveBeenCalledTimes(1);
      expect(addVocabulary).toHaveBeenCalledWith('row-2', 1);
    });

    it('removes vocabulary from the example whose tag was clicked', () => {
      const { removeVocabulary } = setTwoRowsWithLinks();
      renderEditor();

      fireEvent.click(
        screen.getAllByRole('button', { name: 'Remove vocabulary' })[1],
      );

      expect(removeVocabulary).toHaveBeenCalledTimes(1);
      expect(removeVocabulary).toHaveBeenCalledWith('row-2', 3);
    });

    it('changes the Matched Spelling of the example whose picker was used', () => {
      const { setLinkSpelling } = setTwoRowsWithLinks();
      renderEditor();

      fireEvent.change(screen.getByRole('combobox', { name: 'amigo' }), {
        target: { value: '12' },
      });

      expect(setLinkSpelling).toHaveBeenCalledTimes(1);
      expect(setLinkSpelling).toHaveBeenCalledWith('row-1', 1, 12);
    });

    it('hands a spelling choice for a row to the use case', () => {
      const chooseSpelling = vi.fn();
      const cancelSpellingChoice = vi.fn();
      setRows([createMockExampleEditorRow(1)]);
      overrideMockUseExampleEditor({
        vocabularyLinks: {
          ...mockUseExampleEditor().vocabularyLinks,
          vocabularyList: [amigo],
          linksByRowId: {
            'row-1': {
              ...linksFor(amigo, null),
              links: [],
              vocabularyIds: [],
              pendingChoice: {
                rowId: 'row-1',
                vocabularyId: 1,
                word: 'amigo',
                candidates: [amigos, amiga],
                sentence: [
                  { text: 'amigos', spellingId: 11 },
                  { text: ' y ', spellingId: null },
                  { text: 'amiga', spellingId: 12 },
                ],
              },
            },
          },
          chooseSpelling,
          cancelSpellingChoice,
        },
      });
      renderEditor();

      fireEvent.click(screen.getByRole('button', { name: 'amiga' }));
      expect(chooseSpelling).toHaveBeenCalledWith(12);

      fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      expect(cancelSpellingChoice).toHaveBeenCalledTimes(1);
    });
  });
});
