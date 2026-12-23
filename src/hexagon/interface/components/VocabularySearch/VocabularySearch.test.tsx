import VocabularySearch from '@interface/components/VocabularySearch/VocabularySearch';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMockVocabulary } from '@testing/factories/vocabularyFactories';
import { describe, expect, it, vi } from 'vitest';

async function searchFor(
  term: string,
  partOfSpeech: 'Noun' | null,
): Promise<void> {
  render(
    <VocabularySearch
      vocabularyList={[
        createMockVocabulary({
          word: 'agua',
          descriptor: 'water',
          partOfSpeech,
        }),
      ]}
      onVocabularySelect={vi.fn()}
      selectedVocabIds={[]}
    />,
  );
  await userEvent.type(screen.getByRole('textbox'), term);
}

describe('vocabulary search results', () => {
  it('shows the part of speech', async () => {
    await searchFor('agua', 'Noun');

    expect(screen.getByText('agua')).toBeInTheDocument();
    expect(screen.getByText('Noun')).toBeInTheDocument();
  });

  it('shows an item nobody has sorted yet, with no part of speech', async () => {
    await searchFor('agua', null);

    expect(screen.getByText('agua')).toBeInTheDocument();
    expect(screen.queryByText('Noun')).not.toBeInTheDocument();
  });
});
