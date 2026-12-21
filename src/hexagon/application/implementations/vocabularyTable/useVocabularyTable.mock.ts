// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { CreateTableStateHook } from '@application/units/pasteTable/useCreateTableState';
import type { TableRow } from '@domain/PasteTable';
import type { ClipboardEvent } from 'react';
import { VOCABULARY_COLUMNS } from '@application/implementations/vocabularyTable/constants';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

// Default row for testing
const defaultRow: TableRow = {
  id: 'row-1',
  cells: {
    word: 'hola',
    descriptor: 'hello',
    frequency: '100',
    notes: 'greeting',
  },
};

// Default mock implementation that provides happy-path data
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const defaultMockResult: CreateTableStateHook = {
  // Core data structure
  data: {
    rows: [defaultRow],
    columns: VOCABULARY_COLUMNS,
  },

  // Core operations
  updateCell: (_rowId: string, _columnId: string, _value: string) => null,
  resetTable: () => {},

  // Data import
  handlePaste: (_e: ClipboardEvent<Element>) => {},

  // Focus state management
  activeCell: null,
  setActiveCell: (_cell: { rowId: string; columnId: string } | null) => {},

  // Cell focus tracking
  setActiveCellInfo: (_rowId: string, _columnId: string) => {},
  clearActiveCellInfo: () => {},

  // Expose rows for use case to map
  getRows: () => [defaultRow],
  setRows: (
    _rows: TableRow[] | ((currentRows: TableRow[]) => TableRow[]),
  ) => {},
};

// Create an overrideable mock with the default implementation
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const {
  mock: mockUseVocabularyTable,
  override: overrideMockUseVocabularyTable,
  reset: resetMockUseVocabularyTable,
} = createOverrideableMock<() => CreateTableStateHook>(() => defaultMockResult);

// Export default for global mocking
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export default mockUseVocabularyTable;
