import type { UseExampleEditorResult } from '@application/useCases/useExampleEditor';
import type {
  ExampleTechnical,
  ExampleVocabularyLink,
  Spelling,
  Vocabulary,
} from '@learncraft-spanish/shared';
import {
  mockUseVocabulary,
  overrideMockUseVocabulary,
  resetMockUseVocabulary,
} from '@application/units/useVocabulary/useVocabulary.mock';
import { useExampleEditor } from '@application/useCases/useExampleEditor';
import { PartOfSpeech } from '@learncraft-spanish/shared';
import { act, renderHook, waitFor } from '@testing-library/react';
import { createMockExampleTechnicalList } from '@testing/factories/exampleFactory';
import {
  createMockSpelling,
  createMockVocabulary,
} from '@testing/factories/vocabularyFactories';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';
import MockAllProviders from 'mocks/Providers/MockAllProviders';
import { beforeEach, describe, expect, it, vi } from 'vitest';

// Matched Spellings in the Example editor (#384): picking, showing, changing
// and saving each link's spelling.

const {
  mock: examplesToEdit,
  override: overrideExamplesToEdit,
  reset: resetExamplesToEdit,
} = createOverrideableMock({
  examples: [] as ExampleTechnical[] | undefined,
  isLoading: false,
  error: null as Error | null,
});

const updateExamples = vi.fn(async (_commands: unknown) => []);

vi.mock('@application/queries/ExampleQueries/useExamplesToEditQuery', () => ({
  useExamplesToEditQuery: () => examplesToEdit,
}));

vi.mock('@application/queries/ExampleQueries/useExampleMutations', () => ({
  useExampleMutations: () => ({
    createExamples: async () => [],
    examplesCreating: false,
    examplesCreatingError: null,
    updateExamples,
    examplesUpdating: false,
    examplesUpdatingError: null,
    deleteExamples: async () => 0,
    examplesDeleting: false,
    examplesDeletingError: null,
  }),
}));

vi.mock('@application/coordinators/hooks/useSelectedExamplesContext', () => ({
  useSelectedExamplesContext: () => ({
    selectedExampleIds: [7],
    updateSelectedExamples: () => undefined,
    addSelectedExample: () => undefined,
    removeSelectedExample: () => undefined,
    clearSelectedExamples: () => undefined,
  }),
}));

vi.mock('@application/units/useVocabulary', () => ({
  default: () => mockUseVocabulary,
}));

function spelling(id: number, value: string): Spelling {
  return createMockSpelling({ id, value });
}

function item(
  id: number,
  word: string,
  spellings: Spelling[],
  partOfSpeech: PartOfSpeech = PartOfSpeech.Noun,
): Vocabulary {
  return createMockVocabulary({
    id,
    word,
    spellings,
    subcategory: { id: 1, category: 'Any', name: 'Any', partOfSpeech },
  });
}

const amigo = item(1, 'amigo', [
  spelling(10, 'amigo'),
  spelling(11, 'amigos'),
  spelling(12, 'amiga'),
]);
const casa = item(2, 'casa', [spelling(20, 'casa'), spelling(21, 'casas')]);
const cluster = item(3, 'a ver', [spelling(30, 'a ver')], PartOfSpeech.Cluster);
const structure = item(
  4,
  'tener que',
  [spelling(40, 'tener que')],
  PartOfSpeech.OtherStructure,
);
const perro = item(5, 'perro', [spelling(50, 'perro')]);

function example(
  spanish: string,
  vocabularyLinks: ExampleVocabularyLink[] = [],
): ExampleTechnical {
  return createMockExampleTechnicalList(1, {
    id: 7,
    spanish,
    english: 'english',
    spanishAudio: '',
    englishAudio: '',
    vocabularyComplete: false,
    vocabulary: [],
    vocabularyLinks,
  })[0];
}

function renderEditor(spanish: string, links: ExampleVocabularyLink[] = []) {
  overrideExamplesToEdit({ examples: [example(spanish, links)] });
  const view = renderHook(() => useExampleEditor(), {
    wrapper: MockAllProviders,
  });
  const rowId = view.result.current.tableProps.rows[0].id;
  return { view, rowId };
}

function rowLinks(result: { current: UseExampleEditorResult }, rowId: string) {
  return result.current.vocabularyLinks.linksByRowId[rowId];
}

function cellLinks(result: {
  current: UseExampleEditorResult;
}): ExampleVocabularyLink[] {
  return JSON.parse(result.current.tableProps.rows[0].cells.relatedVocabulary);
}

describe('useExampleEditor: Matched Spellings', () => {
  beforeEach(() => {
    resetExamplesToEdit();
    resetMockUseVocabulary();
    overrideMockUseVocabulary({
      vocabulary: [amigo, casa, cluster, structure, perro],
    });
    updateExamples.mockClear();
  });

  it('loads each link with its Matched Spelling from the example', () => {
    const { view, rowId } = renderEditor('Son amigos.', [
      { vocabularyId: 1, spellingId: 11 },
    ]);

    const links = rowLinks(view.result, rowId);
    expect(links.vocabularyIds).toEqual([1]);
    expect(links.links[0]).toMatchObject({
      vocabularyId: 1,
      spellingId: 11,
      vocabulary: amigo,
      spellingOptions: amigo.spellings,
      hasUnknownSpelling: false,
      warning: null,
    });
  });

  describe('adding an item', () => {
    it('links through the one spelling that appears, without asking', async () => {
      const { view, rowId } = renderEditor('Mis amigos.');

      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 1));

      await waitFor(() =>
        expect(cellLinks(view.result)).toEqual([
          { vocabularyId: 1, spellingId: 11 },
        ]),
      );
      expect(rowLinks(view.result, rowId).pendingChoice).toBeNull();
      expect(rowLinks(view.result, rowId).links[0].warning).toBeNull();
    });

    it('asks which spelling when several appear, then links the chosen one', async () => {
      const { view, rowId } = renderEditor('Mi amigo y su amiga.');

      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 1));

      expect(rowLinks(view.result, rowId).pendingChoice).toEqual({
        rowId,
        vocabularyId: 1,
        word: 'amigo',
        candidates: [amigo.spellings[0], amigo.spellings[2]],
        sentence: [
          { text: 'Mi ', spellingId: null },
          { text: 'amigo', spellingId: 10 },
          { text: ' y su ', spellingId: null },
          { text: 'amiga', spellingId: 12 },
          { text: '.', spellingId: null },
        ],
      });
      expect(cellLinks(view.result)).toEqual([]);

      act(() => view.result.current.vocabularyLinks.chooseSpelling(12));

      await waitFor(() =>
        expect(cellLinks(view.result)).toEqual([
          { vocabularyId: 1, spellingId: 12 },
        ]),
      );
      expect(rowLinks(view.result, rowId).pendingChoice).toBeNull();
    });

    it('adds nothing when the person cancels the choice', () => {
      const { view, rowId } = renderEditor('Mi amigo y su amiga.');

      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 1));
      act(() => view.result.current.vocabularyLinks.cancelSpellingChoice());

      expect(rowLinks(view.result, rowId).pendingChoice).toBeNull();
      expect(cellLinks(view.result)).toEqual([]);
      expect(view.result.current.tableProps.hasUnsavedChanges).toBe(false);
    });

    it('links with no spelling and warns when none appears', async () => {
      const { view, rowId } = renderEditor('Tengo un gato.');

      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 5));

      await waitFor(() =>
        expect(cellLinks(view.result)).toEqual([
          { vocabularyId: 5, spellingId: null },
        ]),
      );
      expect(rowLinks(view.result, rowId).links[0].warning).toBe(
        'None of the Spellings of "perro" appear in this Example. Its Spellings may be incomplete.',
      );
    });

    it('links Cluster and Other structure items with no spelling, silently', async () => {
      const { view, rowId } = renderEditor('Tengo un gato.');

      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 3));
      await waitFor(() => expect(cellLinks(view.result)).toHaveLength(1));
      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 4));

      await waitFor(() =>
        expect(cellLinks(view.result)).toEqual([
          { vocabularyId: 3, spellingId: null },
          { vocabularyId: 4, spellingId: null },
        ]),
      );
      expect(
        rowLinks(view.result, rowId).links.map((link) => link.warning),
      ).toEqual([null, null]);
    });

    it('refuses an item that is already linked, and explains why', () => {
      const { view, rowId } = renderEditor('Son amigos.', [
        { vocabularyId: 1, spellingId: 11 },
      ]);

      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 1));

      expect(rowLinks(view.result, rowId).notice).toBe(
        'This Example already links "amigo" through "amigos".',
      );
      expect(cellLinks(view.result)).toEqual([
        { vocabularyId: 1, spellingId: 11 },
      ]);
      expect(view.result.current.tableProps.hasUnsavedChanges).toBe(false);

      act(() => view.result.current.vocabularyLinks.dismissLinkNotice());
      expect(rowLinks(view.result, rowId).notice).toBeNull();
    });

    it('links an item missing from the vocabulary list with no spelling', async () => {
      const { view, rowId } = renderEditor('Hola.');

      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 99));

      await waitFor(() =>
        expect(cellLinks(view.result)).toEqual([
          { vocabularyId: 99, spellingId: null },
        ]),
      );
    });
  });

  describe('changing a link', () => {
    it('switches the spelling to another one, or to none', async () => {
      const { view, rowId } = renderEditor('Mi amigo y su amiga.', [
        { vocabularyId: 1, spellingId: 10 },
        { vocabularyId: 2, spellingId: null },
      ]);

      act(() =>
        view.result.current.vocabularyLinks.setLinkSpelling(rowId, 1, 12),
      );
      await waitFor(() =>
        expect(cellLinks(view.result)).toEqual([
          { vocabularyId: 1, spellingId: 12 },
          { vocabularyId: 2, spellingId: null },
        ]),
      );

      act(() =>
        view.result.current.vocabularyLinks.setLinkSpelling(rowId, 1, null),
      );
      await waitFor(() =>
        expect(cellLinks(view.result)[0]).toEqual({
          vocabularyId: 1,
          spellingId: null,
        }),
      );
    });

    it('removes only the given item', async () => {
      const { view, rowId } = renderEditor('casa', [
        { vocabularyId: 1, spellingId: 10 },
        { vocabularyId: 2, spellingId: 20 },
      ]);

      act(() => view.result.current.vocabularyLinks.removeVocabulary(rowId, 1));

      await waitFor(() =>
        expect(cellLinks(view.result)).toEqual([
          { vocabularyId: 2, spellingId: 20 },
        ]),
      );
    });

    it('flags a spelling that is not one of the item’s spellings', () => {
      const { view, rowId } = renderEditor('Son amigos.', [
        { vocabularyId: 1, spellingId: 999 },
      ]);

      expect(rowLinks(view.result, rowId).links[0].hasUnknownSpelling).toBe(
        true,
      );
    });
  });

  describe('editing the sentence', () => {
    it('warns when the Matched Spelling no longer appears, and keeps it', async () => {
      const { view, rowId } = renderEditor('Son amigos.', [
        { vocabularyId: 1, spellingId: 11 },
      ]);
      expect(rowLinks(view.result, rowId).links[0].warning).toBeNull();

      act(() =>
        view.result.current.tableProps.onCellChange(
          rowId,
          'spanish',
          'Es mi amigo.',
        ),
      );

      await waitFor(() =>
        expect(rowLinks(view.result, rowId).links[0].warning).toBe(
          '"amigos" no longer appears in this Example. Pick another spelling?',
        ),
      );
      expect(cellLinks(view.result)).toEqual([
        { vocabularyId: 1, spellingId: 11 },
      ]);
    });
  });

  describe('saving', () => {
    it('sends every link back, spellingId: null included, after a text-only edit', async () => {
      const links = [
        { vocabularyId: 1, spellingId: 11 },
        { vocabularyId: 3, spellingId: null },
      ];
      const { view, rowId } = renderEditor('Son amigos.', links);

      act(() =>
        view.result.current.tableProps.onCellChange(
          rowId,
          'english',
          'They are friends.',
        ),
      );
      await waitFor(() =>
        expect(view.result.current.tableProps.hasUnsavedChanges).toBe(true),
      );
      await act(async () => {
        await view.result.current.tableProps.onSave?.();
      });

      expect(updateExamples).toHaveBeenCalledWith([
        expect.objectContaining({
          exampleId: 7,
          english: 'They are friends.',
          relatedVocabulary: links,
        }),
      ]);
    });

    it('sends the full link list after a links-only change', async () => {
      const { view, rowId } = renderEditor('Mis amigos en casa.', [
        { vocabularyId: 3, spellingId: null },
      ]);

      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 2));
      await waitFor(() => expect(cellLinks(view.result)).toHaveLength(2));
      act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 1));
      await waitFor(() => expect(cellLinks(view.result)).toHaveLength(3));
      await act(async () => {
        await view.result.current.tableProps.onSave?.();
      });

      expect(updateExamples).toHaveBeenCalledWith([
        expect.objectContaining({
          exampleId: 7,
          relatedVocabulary: [
            { vocabularyId: 3, spellingId: null },
            { vocabularyId: 2, spellingId: 20 },
            { vocabularyId: 1, spellingId: 11 },
          ],
        }),
      ]);
    });

    it('sends an empty list, not no list, when every link is removed', async () => {
      const { view, rowId } = renderEditor('Son amigos.', [
        { vocabularyId: 1, spellingId: 11 },
      ]);

      act(() => view.result.current.vocabularyLinks.removeVocabulary(rowId, 1));
      await waitFor(() => expect(cellLinks(view.result)).toEqual([]));
      await act(async () => {
        await view.result.current.tableProps.onSave?.();
      });

      expect(updateExamples).toHaveBeenCalledWith([
        expect.objectContaining({ exampleId: 7, relatedVocabulary: [] }),
      ]);
    });
  });

  it('discarding clears a waiting choice and a notice', () => {
    const { view, rowId } = renderEditor('Mi amigo y su amiga.');

    act(() => view.result.current.vocabularyLinks.addVocabulary(rowId, 1));
    expect(rowLinks(view.result, rowId).pendingChoice).not.toBeNull();

    act(() => view.result.current.tableProps.onDiscard?.());

    expect(rowLinks(view.result, rowId).pendingChoice).toBeNull();
    expect(rowLinks(view.result, rowId).notice).toBeNull();
  });
});
