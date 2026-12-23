import type { AuthPort } from '@application/ports/authPort';
import type { VocabularyPort } from '@application/ports/vocabularyPort';
import type {
  ListVocabularyResponse,
  Vocabulary,
} from '@learncraft-spanish/shared';
import { createHttpClient } from '@infrastructure/http/client';
import {
  getTotalCountEndpoint,
  getVocabularyByIdEndpoint,
  listVocabularyEndpoint,
} from '@learncraft-spanish/shared';

/**
 * Creates an implementation of the VocabularyPort.
 *
 * This function:
 * 1. Takes the auth provider from the outside world
 * 2. Creates the HTTP client with the provided auth
 * 3. Returns an implementation of the port
 *
 * @param apiUrl The base URL for API requests
 * @param auth The authentication token provider
 * @returns An implementation of the VocabularyPort
 */
export function createVocabularyInfrastructure(
  apiUrl: string,
  auth: AuthPort,
): VocabularyPort {
  // Create an authenticated HTTP client
  const httpClient = createHttpClient(apiUrl, auth);

  return {
    getVocabulary: async (): Promise<Vocabulary[]> => {
      const response = await httpClient.get<ListVocabularyResponse>(
        listVocabularyEndpoint.path,
        listVocabularyEndpoint.requiredScopes,
      );

      // The API returns a paginated response, but our port expects an array
      // Extract items from the pagination wrapper
      return response;
    },

    getVocabularyCount: async (): Promise<number> => {
      // Use the list endpoint with the count parameter
      return httpClient.get<number>(
        getTotalCountEndpoint.path,
        getTotalCountEndpoint.requiredScopes,
      );
    },

    getVocabularyById: async (id: number): Promise<Vocabulary | null> => {
      const path = getVocabularyByIdEndpoint.path.replace(':id', id.toString());
      return httpClient.get<Vocabulary>(
        path,
        getVocabularyByIdEndpoint.requiredScopes,
      );
    },
  };
}
