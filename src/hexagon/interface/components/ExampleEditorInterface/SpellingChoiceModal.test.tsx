import type { PendingSpellingChoice } from '@application/useCases/useExampleEditor';
import { SpellingChoiceModal } from '@interface/components/ExampleEditorInterface/SpellingChoiceModal';
import { fireEvent, render, screen } from '@testing-library/react';
import { createMockSpelling } from '@testing/factories/vocabularyFactories';
import { describe, expect, it, vi } from 'vitest';

const amigo = createMockSpelling({ id: 10, value: 'amigo' });
const amiga = createMockSpelling({ id: 12, value: 'amiga' });

const choice: PendingSpellingChoice = {
  rowId: 'row-7',
  vocabularyId: 1,
  word: 'amigo',
  candidates: [amigo, amiga],
  sentence: [
    { text: 'Mi ', spellingId: null },
    { text: 'amigo', spellingId: 10 },
    { text: ' y su ', spellingId: null },
    { text: 'amiga', spellingId: 12 },
    { text: '.', spellingId: null },
  ],
};

function renderModal() {
  const onChoose = vi.fn();
  const onCancel = vi.fn();
  render(
    <SpellingChoiceModal
      choice={choice}
      onChoose={onChoose}
      onCancel={onCancel}
    />,
  );
  return { onChoose, onCancel };
}

describe('spellingChoiceModal', () => {
  it('names the item and shows the sentence with each candidate highlighted', () => {
    renderModal();

    const dialog = screen.getByRole('dialog', {
      name: 'Which spelling of "amigo"?',
    });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog.querySelector('[lang="es"]')).toHaveTextContent(
      'Mi amigo y su amiga.',
    );
    expect(
      Array.from(dialog.querySelectorAll('mark')).map((m) => m.textContent),
    ).toEqual(['amigo', 'amiga']);
  });

  it('offers one button per candidate, and reports the one chosen', () => {
    const { onChoose, onCancel } = renderModal();

    const list = screen.getByRole('list', { name: 'Spellings' });
    expect(list.querySelectorAll('button')).toHaveLength(2);

    fireEvent.click(screen.getByRole('button', { name: 'amiga' }));
    expect(onChoose).toHaveBeenCalledWith(12);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('cancels from the Cancel button', () => {
    const { onChoose, onCancel } = renderModal();

    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onChoose).not.toHaveBeenCalled();
  });

  it('cancels on Escape', () => {
    const { onCancel } = renderModal();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('ignores other keys', () => {
    const { onCancel } = renderModal();

    fireEvent.keyDown(document, { key: 'Enter' });
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('cancels on a click on the backdrop, not inside the dialog', () => {
    const { onCancel } = renderModal();
    const dialog = screen.getByRole('dialog');

    fireEvent.click(dialog);
    expect(onCancel).not.toHaveBeenCalled();

    fireEvent.click(dialog.parentElement as HTMLElement);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('moves focus into the dialog, and back when it closes', () => {
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();

    const { unmount } = render(
      <SpellingChoiceModal
        choice={choice}
        onChoose={vi.fn()}
        onCancel={vi.fn()}
      />,
    );
    expect(screen.getByRole('dialog')).toHaveFocus();

    unmount();
    expect(opener).toHaveFocus();
    opener.remove();
  });

  it('keeps Tab and Shift+Tab inside the dialog', () => {
    renderModal();
    const first = screen.getByRole('button', { name: 'amigo' });
    const cancel = screen.getByRole('button', { name: 'Cancel' });

    // From the dialog itself, Shift+Tab wraps to the last button
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(cancel).toHaveFocus();

    // From the last button, Tab wraps to the first
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(first).toHaveFocus();

    // From the first button, Shift+Tab wraps to the last
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(cancel).toHaveFocus();
  });

  it('brings focus back in if it has left the dialog', () => {
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    renderModal();
    outside.focus();

    fireEvent.keyDown(document, { key: 'Tab' });
    expect(screen.getByRole('button', { name: 'amigo' })).toHaveFocus();
    outside.remove();
  });
});
