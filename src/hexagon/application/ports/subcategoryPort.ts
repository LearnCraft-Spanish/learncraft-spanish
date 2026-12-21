// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { Subcategory } from '@learncraft-spanish/shared';

/**
 * Port for subcategory operations.
 * This is the interface that infrastructure must implement.
 *
 * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
 */
export interface SubcategoryPort {
  /**
   * Get all available subcategories
   */
  getSubcategories: () => Promise<Subcategory[]>;
}
