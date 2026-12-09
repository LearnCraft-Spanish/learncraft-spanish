import { ContextualMenuProvider } from '@composition/providers/ContextualMenuProvider';
import { VocabTagEditor } from '@interface/components/VocabTagEditor/VocabTagEditor';
import { fireEvent, render, screen } from '@testing-library/react';
import { createMockVocabularyList } from '@testing/factories/vocabularyFactories';
import { TestQueryClientProvider } from '@testing/providers/TestQueryClientProvider';
import { describe, expect, it, vi } from 'vitest';

// The tag details and the search box have their own behavior; this file is
// about which ids the editor shows as tags.
vi.mock('@interface/components/VocabTagDetails/VocabTagContainer', () => ({
  default: ({
    vocabulary,
    removeButton,
  }: {
    vocabulary: { id: number; word: string };
    removeButton: React.ReactNode;
  }) => (
    <span data-testid="known-tag">
      {vocabulary.word}
      {removeButton}
    </span>
  ),
}));
vi.mock('@interface/components/VocabularySearch/VocabularySearch', () => ({
  default: () => <div data-testid="vocabulary-search" />,
}));

function renderEditor(props: {
  selectedVocabularyIds: number[];
  vocabularyList?: ReturnType<typeof createMockVocabularyList>;
  onVocabularyRemove?: (id: number) => void;
}) {
  return render(
    <TestQueryClientProvider>
      <ContextualMenuProvider>
        <VocabTagEditor
          vocabularyList={props.vocabularyList ?? createMockVocabularyList(3)}
          selectedVocabularyIds={props.selectedVocabularyIds}
          onVocabularyAdd={vi.fn()}
          onVocabularyRemove={props.onVocabularyRemove ?? vi.fn()}
        />
      </ContextualMenuProvider>
    </TestQueryClientProvider>,
  );
}

describe('vocabTagEditor unknown vocabulary', () => {
  it('shows a tag for each selected id the vocabulary list has', () => {
    const list = createMockVocabularyList(3);

    renderEditor({
      vocabularyList: list,
      selectedVocabularyIds: [list[0].id, list[1].id],
    });

    expect(screen.getAllByTestId('known-tag')).toHaveLength(2);
    expect(screen.queryByText(/Unknown vocabulary/)).not.toBeInTheDocument();
  });

  it('shows an id the vocabulary list no longer has as an unknown chip', () => {
    const list = createMockVocabularyList(3);

    renderEditor({
      vocabularyList: list,
      selectedVocabularyIds: [list[0].id, 987_654],
    });

    expect(screen.getAllByTestId('known-tag')).toHaveLength(1);
    expect(
      screen.getByRole('button', {
        name: 'Unknown vocabulary (id 987654): remove',
      }),
    ).toBeInTheDocument();
  });

  it('removes the unknown id when its chip is clicked, so the example can be fixed', () => {
    const onVocabularyRemove = vi.fn();
    renderEditor({
      selectedVocabularyIds: [987_654],
      onVocabularyRemove,
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'Unknown vocabulary (id 987654): remove',
      }),
    );

    expect(onVocabularyRemove).toHaveBeenCalledWith(987_654);
  });

  it('does not call every id unknown while the vocabulary list is still empty', () => {
    renderEditor({ vocabularyList: [], selectedVocabularyIds: [1, 2] });

    expect(screen.queryByText(/Unknown vocabulary/)).not.toBeInTheDocument();
  });
});
