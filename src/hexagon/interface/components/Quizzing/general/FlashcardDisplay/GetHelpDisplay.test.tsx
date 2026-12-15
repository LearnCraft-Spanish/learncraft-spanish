import type { TagMatchedSpelling } from '@domain/functions/matchedSpelling';
import { mockUseLessonPopup } from '@application/units/useLessonPopup.mock';
import { ContextualMenuProvider } from '@composition/providers/ContextualMenuProvider';
import { GetHelpDisplay } from '@interface/components/Quizzing/general/FlashcardDisplay/GetHelpDisplay';
import { render, screen } from '@testing-library/react';
import {
  createMockSpelling,
  createMockVocabulary,
} from '@testing/factories/vocabularyFactories';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@application/units/useLessonPopup', () => ({
  default: mockUseLessonPopup,
}));

// The tag details have their own tests; this file checks what Get Help
// passes them.
vi.mock('@interface/components/VocabTagDetails/VocabTagContainer', () => ({
  default: ({
    vocabulary,
    matchedSpelling,
    showNoSpelling,
  }: {
    vocabulary: { word: string };
    matchedSpelling?: TagMatchedSpelling;
    showNoSpelling?: boolean;
  }) => (
    <span
      data-testid="tag"
      data-spelling-value={
        matchedSpelling?.kind === 'matched'
          ? matchedSpelling.spelling.value
          : matchedSpelling?.kind
      }
      data-show-no-spelling={String(Boolean(showNoSpelling))}
    >
      {vocabulary.word}
    </span>
  ),
}));

describe('getHelpDisplay', () => {
  it("gives each tag the Example's Matched Spelling, without the editor's no-spelling row", () => {
    const amigo = createMockVocabulary({
      id: 1,
      word: 'amigo',
      spellings: [createMockSpelling({ id: 10, value: 'amigos' })],
    });
    const ser = createMockVocabulary({ id: 2, word: 'ser' });

    render(
      <ContextualMenuProvider>
        <GetHelpDisplay
          vocabulary={[amigo, ser]}
          vocabularyLinks={[
            { vocabularyId: 1, spellingId: 10 },
            { vocabularyId: 2, spellingId: null },
          ]}
        />
      </ContextualMenuProvider>,
    );

    const [amigoTag, serTag] = screen.getAllByTestId('tag');
    expect(amigoTag).toHaveAttribute('data-spelling-value', 'amigos');
    expect(serTag).toHaveAttribute('data-spelling-value', 'noSpelling');
    expect(serTag).toHaveAttribute('data-show-no-spelling', 'false');
  });
});
