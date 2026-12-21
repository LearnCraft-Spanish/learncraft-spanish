import { SpellingCandidateList } from '@interface/components/ExampleEditorInterface/SpellingCandidateList';
import { fireEvent, render, screen } from '@testing-library/react';
import { createMockSpelling } from '@testing/factories/vocabularyFactories';
import { describe, expect, it, vi } from 'vitest';

const amigo = createMockSpelling({ id: 10, value: 'amigo' });
const amiga = createMockSpelling({ id: 12, value: 'amiga' });

describe('spellingCandidateList', () => {
  it('shows the candidates in order and reports the one chosen', () => {
    const onChoose = vi.fn();
    render(
      <SpellingCandidateList candidates={[amigo, amiga]} onChoose={onChoose} />,
    );

    expect(
      screen.getAllByRole('button').map((button) => button.textContent),
    ).toEqual(['amigo', 'amiga']);

    fireEvent.click(screen.getByRole('button', { name: 'amigo' }));
    expect(onChoose).toHaveBeenCalledWith(10);
  });

  it('shows nothing to choose when there are no candidates', () => {
    render(<SpellingCandidateList candidates={[]} onChoose={vi.fn()} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
