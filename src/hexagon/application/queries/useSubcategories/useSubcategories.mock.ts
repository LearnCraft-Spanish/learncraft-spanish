// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { UseSubcategoriesResult } from '@application/queries/useSubcategories/useSubcategories';
import { createMockSubcategoryList } from '@testing/factories/subcategoryFactories';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

// Default mock implementation with sensible defaults
const defaultMockResult: UseSubcategoriesResult = {
  subcategories: createMockSubcategoryList(),
  loading: false,
  error: null,
  refetch: () => Promise.resolve(),
};

// Create an overrideable mock with the default implementation
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const {
  mock: mockUseSubcategories,
  override: overrideMockUseSubcategories,
  reset: resetMockUseSubcategories,
} = createOverrideableMock<UseSubcategoriesResult>(defaultMockResult);

// Export default for global mocking
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export default mockUseSubcategories;
