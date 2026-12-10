# Vocabulary Infrastructure

This directory contains implementations of vocabulary-related ports defined in the application layer.

## ⚠️ CRITICAL: API Path Usage Policy ⚠️

**HARDCODING API PATHS IS STRICTLY PROHIBITED.**

All API paths MUST come from the shared package endpoint definitions:

```typescript
// CORRECT - Using shared package endpoints
import { SubcategoryEndpoints } from '@learncraft-spanish/shared';

// Then in your code:
const path = SubcategoryEndpoints.getById.path.replace(':id', id);
```

## Implementations

### `subcategoryInfrastructure.ts`

Implements the `SubcategoryPort` which provides methods for fetching subcategories from the API.

### `vocabularyInfrastructure.ts`

Implements the `VocabularyPort` which provides methods for fetching and managing vocabulary items.

## Deprecated code

The vocabulary port's subcategory page, subcategory count, create, delete and related-records functions, and all of `subcategoryInfrastructure.ts`, are used only by the unrouted vocabulary editor and are marked deprecated. See [`documentation/deprecated/vocabulary-editor.md`](../../../../documentation/deprecated/vocabulary-editor.md) for the full list and the endpoints they call.

## Testing

Each implementation must have corresponding tests that mock external API calls to ensure fast and reliable testing.
