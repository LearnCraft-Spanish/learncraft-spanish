import type { PendingSpellingChoice } from '@application/useCases/useExampleEditor';
import type { JSX } from 'react';
import { SpellingCandidateList } from '@interface/components/ExampleEditorInterface/SpellingCandidateList';
import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import styles from './SpellingChoiceModal.module.scss';

/**
 * Asks which of an item's Spellings an Example uses, when several of them
 * appear in its Spanish text. Shows the sentence with each candidate
 * highlighted. Cancel, Escape and a click on the backdrop all cancel.
 * Focus moves in on open, stays inside while open, and returns on close.
 *
 * Portaled to `body` so the table's cells cannot clip or misplace it.
 */
export function SpellingChoiceModal({
  choice,
  onChoose,
  onCancel,
}: {
  choice: PendingSpellingChoice;
  onChoose: (spellingId: number) => void;
  onCancel: () => void;
}): JSX.Element {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onCancel();
        return;
      }
      if (event.key === 'Tab') {
        keepFocusInside(event);
      }
    }
    // Tab and Shift+Tab wrap around the dialog's buttons instead of leaving
    // for the table behind it
    function keepFocusInside(event: KeyboardEvent): void {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const buttons = Array.from(dialog.querySelectorAll('button'));
      if (buttons.length === 0) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const active = document.activeElement;
      const inside = active instanceof Node && dialog.contains(active);
      if (
        event.shiftKey &&
        (active === first || active === dialog || !inside)
      ) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onCancel]);

  useEffect(() => {
    // Move focus into the dialog, and back where it was when it closes
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    dialogRef.current?.focus();
    return () => previouslyFocused?.focus();
  }, []);

  return createPortal(
    <div className={styles.scrim} onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={styles.dialog}
        tabIndex={-1}
        ref={dialogRef}
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className={styles.title}>
          {`Which spelling of "${choice.word}"?`}
        </h2>
        <p className={styles.prompt}>
          Several of its spellings appear in this Example. Which one does it
          use?
        </p>
        <p className={styles.sentence} lang="es">
          {choice.sentence.map((segment, index) =>
            segment.spellingId === null ? (
              // Pieces never reorder, so their position is a stable key
              // eslint-disable-next-line react/no-array-index-key
              <span key={index}>{segment.text}</span>
            ) : (
              // eslint-disable-next-line react/no-array-index-key
              <mark key={index} className={styles.highlight}>
                {segment.text}
              </mark>
            ),
          )}
        </p>
        <SpellingCandidateList
          candidates={choice.candidates}
          onChoose={onChoose}
        />
        <div className={styles.actions}>
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
