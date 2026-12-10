import type {
  CreateVocabulary,
  Vocabulary,
  VocabularyRelatedRecords,
} from '@learncraft-spanish/shared';

/**
 * Port for all vocabulary operations.
 * This defines the interface that infrastructure must implement.
 */
export interface VocabularyPort {
  /**
   * Get all vocabulary items
   */
  getVocabulary: () => Promise<Vocabulary[]>;

  /**
   * Get all vocabulary items by subcategory
   *
   * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
   */
  getVocabularyBySubcategory: (
    subcategoryId: number,
    page: number,
    limit: number,
  ) => Promise<Vocabulary[]>;

  /**
   * Get a vocabulary item by ID
   */
  getVocabularyById: (id: number) => Promise<Vocabulary | null>;

  /**
   * Get the total count of vocabulary items
   */
  getVocabularyCount: () => Promise<number>;

  /**
   * Get the total count of vocabulary items by subcategory
   *
   * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
   */
  getVocabularyCountBySubcategory: (subcategoryId: number) => Promise<number>;

  /**
   * Create a new vocabulary item
   *
   * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
   */
  createVocabulary: (command: CreateVocabulary[]) => Promise<number[]>;

  /**
   * Delete a vocabulary item
   *
   * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
   */
  deleteVocabulary: (id: number[]) => Promise<number>;

  /**
   * Get all records associated with a vocabulary record
   *
   * @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt.
   */
  getRelatedRecords: (id: number) => Promise<VocabularyRelatedRecords>;
}
