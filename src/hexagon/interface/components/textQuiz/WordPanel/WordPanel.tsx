import type { VocabInfo } from '@application/units/useVocabInfo';
import type { TagMatchedSpelling } from '@domain/functions/matchedSpelling';
import type { Vocabulary } from '@learncraft-spanish/shared';
import type { JSX } from 'react';
import { Eyebrow } from '@interface/components/general/Eyebrow/Eyebrow';
import { IconButton } from '@interface/components/general/IconButton/IconButton';
import styles from './WordPanel.module.scss';

interface WordPanelProps {
  vocabulary: Vocabulary;
  /** `useVocabInfo` in production. A real hook — see the component note. */
  vocabInfoHook: (vocab: Vocabulary) => VocabInfo;
  /** Renders an X in the top-right corner. Desktop only — the mobile
   * `WordPanelModal` supplies its own close button. */
  onClose?: () => void;
  /** The item's Matched Spelling in the current Example, when known */
  matchedSpelling?: TagMatchedSpelling;
}

/**
 * Deep Navy detail card for one selected vocabulary chip. `vocabInfoHook` is
 * a React hook in production, so this component must only ever be mounted
 * while a word is selected, and keyed by vocabulary id so a new selection
 * remounts it rather than re-running the hook with a stale id mid-render.
 */
export function WordPanel({
  vocabulary,
  vocabInfoHook,
  onClose,
  matchedSpelling,
}: WordPanelProps): JSX.Element {
  const info = vocabInfoHook(vocabulary);
  // `vocabInfoHook` (`useVocabInfo` in production) already scopes and sorts
  // this list with the student's active course pinned first, so this
  // component renders it as given rather than re-sorting.
  const lessons = info.lessons ?? [];

  return (
    <div className={styles.root}>
      {onClose && (
        <div className={styles.close}>
          <IconButton
            icon="x"
            label="Close word details"
            size="sm"
            tone="onDark"
            onClick={onClose}
          />
        </div>
      )}
      <p className={styles.word}>{info.word}</p>
      <p className={styles.gloss}>{info.descriptor}</p>
      {info.partOfSpeech && (
        <p className={styles.meta}>
          <strong>{info.partOfSpeech}</strong>
        </p>
      )}
      {matchedSpelling?.kind === 'matched' && (
        <>
          <p className={styles.spellingDetail}>
            Spelling: {matchedSpelling.spelling.value}
          </p>
          {matchedSpelling.usageNote && (
            <p className={styles.spellingDetail}>
              Usage note: {matchedSpelling.usageNote}
            </p>
          )}
        </>
      )}
      {info.verb && (
        <p className={styles.verbDetail}>
          Verb Infinitive: {info.verb.infinitive}
        </p>
      )}
      {info.conjugation.length > 0 && (
        <p className={styles.verbDetail}>
          Conjugation: {info.conjugation.join(', ')}
        </p>
      )}
      {info.tags.length > 0 && (
        <p className={styles.verbDetail}>Tags: {info.tags.join(', ')}</p>
      )}

      <div className={styles.divider} />

      <Eyebrow as="h3">Taught in</Eyebrow>

      {info.lessonsLoading ? (
        <p className={styles.loading}>Loading lessons…</p>
      ) : lessons.length === 0 ? (
        <p className={styles.loading}>No lessons found.</p>
      ) : (
        <ul className={styles.lessons}>
          {lessons.map((lesson) => (
            <li className={styles.lessonRow} key={lesson.id}>
              {lesson.courseName} lesson {lesson.lessonNumber}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
