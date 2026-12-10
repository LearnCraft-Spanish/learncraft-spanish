// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { UseVerbCreationResult } from '@application/useCases/useVerbCreation';
import type { CreateVerbVocabulary } from '@learncraft-spanish/shared';
import { PartOfSpeech } from '@learncraft-spanish/shared';
import { createMockSubcategoryList } from '@testing/factories/subcategoryFactories';
import { vi } from 'vitest';

// Create default mock data
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const defaultResult: UseVerbCreationResult = {
  verbSubcategories: createMockSubcategoryList(3).filter(
    (s) => s.partOfSpeech === PartOfSpeech.Verb,
  ),
  loadingSubcategories: false,
  selectedSubcategoryId: 1,
  setSelectedSubcategoryId: vi.fn<(id: number) => void>(),
  creating: false,
  creationError: null,
  createVerbVocabulary: vi
    .fn<(verbData: CreateVerbVocabulary[]) => Promise<number[]>>()
    .mockResolvedValue([1, 2, 3]),
};

// Create the mock with its implementation defined here
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const mockUseVerbCreation = vi
  .fn<() => UseVerbCreationResult>()
  .mockReturnValue(defaultResult);

// Helper to override mock values for specific tests
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export const overrideMockUseVerbCreation = (
  config: Partial<UseVerbCreationResult> = {},
) => {
  const result = { ...defaultResult, ...config };
  mockUseVerbCreation.mockReturnValue(result);
  return result;
};

// Export default for global mocking
/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export default mockUseVerbCreation;
