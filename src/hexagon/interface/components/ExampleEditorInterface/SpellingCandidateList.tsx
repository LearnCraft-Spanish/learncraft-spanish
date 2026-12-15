import type { Spelling } from '@learncraft-spanish/shared';
import type { JSX } from 'react';
import styles from './SpellingChoiceModal.module.scss';

/**
 * The Spellings the person can choose between, one button each. Kept apart
 * from the modal around it so it can become a multi-select later without
 * touching the dialog.
 */
export function SpellingCandidateList({
  candidates,
  onChoose,
}: {
  candidates: Spelling[];
  onChoose: (spellingId: number) => void;
}): JSX.Element {
  return (
    <ul className={styles.candidates} aria-label="Spellings">
      {candidates.map((spelling) => (
        <li key={spelling.id}>
          <button
            type="button"
            className={styles.candidate}
            onClick={() => onChoose(spelling.id)}
          >
            {spelling.value}
          </button>
        </li>
      ))}
    </ul>
  );
}
