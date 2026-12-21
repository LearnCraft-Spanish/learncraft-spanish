// DEPRECATED(vocabulary-editor)
// The vocabulary editor is unused and unrouted. This file is to be removed or rebuilt with it. See documentation/deprecated/vocabulary-editor.md.

import type { SubcategoryPort } from '@application/ports/subcategoryPort';
import { useAuthAdapter } from '@application/adapters/authAdapter';
import { config } from '@config';
import { createSubcategoryInfrastructure } from '@infrastructure/vocabulary/subcategoryInfrastructure';

/** @deprecated DEPRECATED(vocabulary-editor): unused and unrouted vocabulary editor, to be removed or rebuilt. */
export function useSubcategoryAdapter(): SubcategoryPort {
  // Get API URL from config
  const apiUrl = config.backendDomain;

  // Use our auth adapter rather than direct dependency on useAuth hook
  const auth = useAuthAdapter();

  return createSubcategoryInfrastructure(apiUrl, auth);
}
