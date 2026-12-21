// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { SubcategoryPort } from '@application/ports/subcategoryPort';
import { createMockSubcategoryList } from '@testing/factories/subcategoryFactories';
import { createOverrideableMock } from '@testing/utils/createOverrideableMock';

// Create a default mock implementation
const defaultMockAdapter: SubcategoryPort = {
  getSubcategories: () => Promise.resolve(createMockSubcategoryList(3)),
};

// Create an overrideable mock with the default implementation
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const {
  mock: mockSubcategoryAdapter,
  override: overrideMockSubcategoryAdapter,
  reset: resetMockSubcategoryAdapter,
} = createOverrideableMock<SubcategoryPort>(defaultMockAdapter);

// Export the default mock for global mocking
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export default mockSubcategoryAdapter;
