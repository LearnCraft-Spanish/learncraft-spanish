import type { Vocabulary } from '@learncraft-spanish/shared';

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
   * Get a vocabulary item by ID
   */
  getVocabularyById: (id: number) => Promise<Vocabulary | null>;

  /**
   * Get the total count of vocabulary items
   */
  getVocabularyCount: () => Promise<number>;
}
