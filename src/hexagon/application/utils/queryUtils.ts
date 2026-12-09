/**
 * Utilities for working with TanStack Query.
 * These help maintain consistent patterns across query hooks.
 */

/**
 * Normalizes any caught error value to ensure it's always an Error instance.
 * Use this in catch blocks to handle cases where non-Error values might be thrown.
 *
 * JavaScript allows throwing any value (strings, objects, etc.), and TypeScript
 * catch blocks have type 'unknown'. This function ensures type safety and consistent
 * error handling by always returning an Error instance.
 *
 * @param error The unknown error value from a catch block
 * @returns A proper Error object (never null)
 */
export function normalizeError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

/**
 * Normalizes a TanStack Query error to ensure it's always an Error instance.
 * This provides a consistent error interface for consumers.
 *
 * @param error The unknown error from TanStack Query
 * @returns A proper Error object or null
 */
export function normalizeQueryError(error: unknown): Error | null {
  if (!error) return null;

  return normalizeError(error);
}

/**
 * Common query configuration options used across the application.
 */
export const queryDefaults = {
  /**
   * Configuration for rarely changing reference data.
   * Uses infinite stale time and cache time.
   */
  referenceData: {
    staleTime: Infinity,
    gcTime: Infinity,
  },

  /**
   * Catalog data that staff edit in the database (vocabulary, subcategories,
   * skill tags). Not `referenceData`: a tab left open across a database change
   * (e.g. the vocabulary merge) must not keep showing it until a reload.
   * Once older than `staleTime`, refocusing the window refetches it.
   * `gcTime` stays infinite like `referenceData`.
   */
  liveReferenceData: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: Infinity,
    refetchOnWindowFocus: true,
  },

  /**
   * Records an admin is editing in a table (examples to edit). Stale sooner
   * than `liveReferenceData`, because saving a stale row re-sends its related
   * vocabulary ids. Refocusing the window refetches once it is stale. Unsaved
   * cell edits are kept apart from the fetched rows, so a refetch does not
   * discard them.
   */
  liveEditingData: {
    staleTime: 60 * 1000, // 1 minute
    gcTime: Infinity,
    refetchOnWindowFocus: true,
  },

  /**
   * Configuration for standard entity data.
   * Uses reasonable defaults for typical entity data.
   */
  entityData: {
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  },
};
