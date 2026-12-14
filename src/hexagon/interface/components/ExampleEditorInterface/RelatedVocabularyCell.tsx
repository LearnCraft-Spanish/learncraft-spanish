import type { RowVocabularyLinks } from '@application/useCases/useExampleEditor';
import type { Vocabulary } from '@learncraft-spanish/shared';
import { VocabTagEditor } from '@interface/components/VocabTagEditor/VocabTagEditor';
import { useMemo } from 'react';
import styles from './RelatedVocabularyCell.module.scss';

const NO_SPELLING = '';

/**
 * Cell for the relatedVocabulary column: the Example's vocabulary links, each
 * with its Matched Spelling. Linking rules live in the use case; this cell
 * only shows them and reports what the person does.
 */
export function RelatedVocabularyCell({
  rowLinks,
  vocabularyList,
  onVocabularyAdd,
  onVocabularyRemove,
  onSpellingChange,
  onSpellingChoose,
  onSpellingChoiceCancel,
  onNoticeDismiss,
  rowId,
}: {
  rowLinks: RowVocabularyLinks | undefined;
  vocabularyList: Vocabulary[];
  onVocabularyAdd: (vocabId: number) => void;
  onVocabularyRemove: (vocabId: number) => void;
  onSpellingChange: (vocabId: number, spellingId: number | null) => void;
  onSpellingChoose: (spellingId: number) => void;
  onSpellingChoiceCancel: () => void;
  onNoticeDismiss: () => void;
  rowId: string;
}) {
  // rowId format is "row-{entityId}"; the tag popup wants the example id
  const exampleId = useMemo(() => {
    const entityIdStr = rowId.startsWith('row-') ? rowId.slice(4) : rowId;
    const id = Number.parseInt(entityIdStr);
    return Number.isNaN(id) ? 0 : id;
  }, [rowId]);

  const links = rowLinks?.links ?? [];
  const pendingChoice = rowLinks?.pendingChoice ?? null;
  const notice = rowLinks?.notice ?? null;

  return (
    <div className={styles.cell}>
      <VocabTagEditor
        vocabularyList={vocabularyList}
        selectedVocabularyIds={rowLinks?.vocabularyIds ?? []}
        vocabularyLinks={links}
        onVocabularyAdd={onVocabularyAdd}
        onVocabularyRemove={onVocabularyRemove}
        exampleId={exampleId}
      />

      {pendingChoice && (
        <div
          className={styles.choice}
          role="group"
          aria-label={`Choose a spelling for ${pendingChoice.word}`}
        >
          <p className={styles.message}>
            {`Several spellings of "${pendingChoice.word}" appear in this Example. Which one does it use?`}
          </p>
          <div className={styles.choiceButtons}>
            {pendingChoice.candidates.map((spelling) => (
              <button
                key={spelling.id}
                type="button"
                onClick={() => onSpellingChoose(spelling.id)}
              >
                {spelling.value}
              </button>
            ))}
            <button type="button" onClick={onSpellingChoiceCancel}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {notice && (
        <div className={styles.notice} role="status">
          <p className={styles.message}>{notice}</p>
          <button type="button" onClick={onNoticeDismiss}>
            OK
          </button>
        </div>
      )}

      {links.length > 0 && (
        <ul className={styles.links} aria-label="Matched spellings">
          {links.map((link) => {
            if (!link.vocabulary) {
              // VocabTagEditor shows unknown items and offers their removal
              return null;
            }
            return (
              <li key={link.vocabularyId} className={styles.link}>
                <label className={styles.linkLabel}>
                  <span>{link.vocabulary.word}</span>
                  <select
                    value={
                      link.spellingId === null
                        ? NO_SPELLING
                        : String(link.spellingId)
                    }
                    onChange={(e) =>
                      onSpellingChange(
                        link.vocabularyId,
                        e.target.value === NO_SPELLING
                          ? null
                          : Number(e.target.value),
                      )
                    }
                  >
                    <option value={NO_SPELLING}>no spelling</option>
                    {link.spellingOptions.map((spelling) => (
                      <option key={spelling.id} value={String(spelling.id)}>
                        {spelling.value}
                      </option>
                    ))}
                    {link.hasUnknownSpelling && (
                      <option value={String(link.spellingId)}>
                        {`unknown spelling (id ${link.spellingId})`}
                      </option>
                    )}
                  </select>
                </label>
                {link.warning && (
                  <p className={styles.warning} role="note">
                    {link.warning}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
