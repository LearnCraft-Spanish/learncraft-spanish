// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type {
  CreateVerbVocabulary,
  Subcategory,
} from '@learncraft-spanish/shared';

/**
 * UseVerbCreationResult represents the return type of the useVerbCreation hook.
 *
 * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
 */
export interface UseVerbCreationResult {
  // Subcategory selection
  verbSubcategories: Subcategory[];
  loadingSubcategories: boolean;
  selectedSubcategoryId: number;
  setSelectedSubcategoryId: (id: number) => void;

  // Creation status
  creating: boolean;
  creationError: Error | null;

  // Creation methods
  createVerbVocabulary: (verbData: CreateVerbVocabulary[]) => Promise<number[]>;
}
