// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { VocabularyPaginationState } from '@application/useCases/types';
import type { UseNonVerbCreationResult } from '@application/useCases/useNonVerbCreation/useNonVerbCreation';
import type { CreateTableUseCaseProps } from '@interface/components/CreateTable/types';
import { defaultMockResult as defaultTableHook } from '@application/implementations/vocabularyTable/useVocabularyTable.mock';
import { mockUseVocabularyPage } from '@application/units/useVocabularyPage/useVocabularyPage.mock';
import { createMockSubcategoryList } from '@testing/factories/subcategoryFactories';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';
import { vi } from 'vitest';

// ---- Reusable mock data
const mockSubcategories = createMockSubcategoryList(5).filter(
  (subcategory) => subcategory.partOfSpeech !== 'Verb',
);

// Create simple mocks
const mockSetSubcategoryId = vi.fn<(id: string) => void>();
const mockGoToNextPage = vi.fn<() => void>();
const mockGoToPreviousPage = vi.fn<() => void>();
const mockOnSave = vi.fn<() => Promise<void>>().mockResolvedValue(undefined);

// ---- Create a proper pagination state that matches VocabularyPaginationState
const vocabularyPageResult = mockUseVocabularyPage();
const mockPagination: VocabularyPaginationState = {
  vocabularyItems: vocabularyPageResult.items,
  isLoading: vocabularyPageResult.isLoading,
  isCountLoading: vocabularyPageResult.isCountLoading,
  isFetching: vocabularyPageResult.isFetching,
  error: vocabularyPageResult.error,
  totalCount: vocabularyPageResult.totalCount,
  totalPages: vocabularyPageResult.totalPages,
  hasMorePages: vocabularyPageResult.hasMorePages,
  currentPage: vocabularyPageResult.page,
  pageSize: vocabularyPageResult.pageSize,
  goToNextPage: mockGoToNextPage,
  goToPreviousPage: mockGoToPreviousPage,
};

// Create mock table props
const mockTableProps: CreateTableUseCaseProps = {
  rows: defaultTableHook.data.rows,
  columns: defaultTableHook.data.columns,
  validationErrors: {},
  isValid: true,
  isSaving: false,
  hasData: true,
  onCellChange: defaultTableHook.updateCell,
  onPaste: defaultTableHook.handlePaste,
  activeCell: null,
  setActiveCell: () => {},
  onSave: mockOnSave,
  onReset: defaultTableHook.resetTable,
  setActiveCellInfo: defaultTableHook.setActiveCellInfo,
  clearActiveCellInfo: defaultTableHook.clearActiveCellInfo,
};

// ---- Default mock result
const defaultResult: UseNonVerbCreationResult = {
  nonVerbSubcategories: mockSubcategories,
  loadingSubcategories: false,
  selectedSubcategoryId: mockSubcategories[0].id.toString(),
  setSelectedSubcategoryId: mockSetSubcategoryId,

  creating: false,
  creationError: null,

  // Table props - ready to pass to CreateTable component
  tableProps: mockTableProps,

  currentVocabularyPagination: mockPagination,
};

// Create an overrideable mock with the default implementation
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const {
  mock: mockUseNonVerbCreation,
  override: overrideMockUseNonVerbCreation,
  reset: resetMockUseNonVerbCreation,
} = createOverrideableMock<() => UseNonVerbCreationResult>(() => defaultResult);

// Export default for global mocking
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export default mockUseNonVerbCreation;

// Export the default result for defensive test setup
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export { defaultResult };
