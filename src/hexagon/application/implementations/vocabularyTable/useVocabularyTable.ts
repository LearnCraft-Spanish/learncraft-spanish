// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { CreateTableStateHook } from '@application/units/pasteTable/useCreateTableState';
import {
  SCHEMA_FIELD_CONFIG,
  VOCABULARY_COLUMNS,
} from '@application/implementations/vocabularyTable/constants';
import { useCreateTableState } from '@application/units/pasteTable';

/**
 * Custom hook for managing vocabulary data in a table format.
 * Returns focused state hook (no mapping, no validation).
 * Use case composes mapping and validation separately.
 *
 * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
 */
export function useVocabularyTable(): CreateTableStateHook {
  return useCreateTableState({
    columns: VOCABULARY_COLUMNS,
  });
}

// Re-export constants to maintain the same public API
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export { SCHEMA_FIELD_CONFIG, VOCABULARY_COLUMNS };
