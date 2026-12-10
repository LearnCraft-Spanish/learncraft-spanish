# Deprecated: the vocabulary editor

> Marked deprecated by [#447](https://github.com/LearnCraft-Spanish/learncraft-spanish/issues/447), part of [lcs-ops#27](https://github.com/LearnCraft-Spanish/lcs-ops/issues/27). Nothing here was deleted and no behaviour changed. The marking only exists so one search finds all of this code.

Find all of it with:

```bash
rg "DEPRECATED\(vocabulary-editor\)" src
```

Every file listed below starts with a comment containing `DEPRECATED(vocabulary-editor)`. Every exported symbol, and every member of a shared module, carries a `@deprecated` JSDoc tag with the same text, so editors strike it through. When you remove or rebuild the editor, this search is the checklist. Delete this doc with it.

## What the editor did

An admin-only page, `VocabularyCreatorPage`, that could:

- **Add a verb**: a form for the infinitive, translation, regular flag and verb subcategory, submitted as one `CreateVerbVocabulary` command. It sent a placeholder `verbId: 0` and an empty conjugation tag list, so it was never a complete verb flow.
- **Add non-verb vocabulary in bulk**: pick a non-verb subcategory, paste rows into a table (word, descriptor, frequency, notes), validate them against `CreateNonVerbVocabularySchema`, and save the batch.
- **List vocabulary**: a paginated table of the items already in the chosen subcategory.
- **Delete vocabulary**: a modal on each table row that showed how many example links, lesson links and spellings would go with the item, then deleted it.

## When it stopped being reachable

- The route and the menu link were commented out in `dcdafcd5` (2026-04-23, "Vocabulary Manager (creator): archived for now, system is so out of wack and unused"). That commit changed `src/routes/AppRoutes.tsx` and `src/sections/Menu.tsx`. It reached `staging` in [PR #267](https://github.com/LearnCraft-Spanish/learncraft-spanish/pull/267) and `main` in [PR #268](https://github.com/LearnCraft-Spanish/learncraft-spanish/pull/268), both on 2026-04-24.
- The route was `/vocabularymanager`, guarded by `isAdmin`.
- `8fe5bee5` removed the commented-out code, `a20ddec5` (2026-04-24) put it back, and `e026c920` (2026-06-12, code splitting) removed the commented-out route and import for good.
- `src/sections/Menu.tsx` still holds a commented-out "Create Vocabulary" link to `/vocabularymanager`. It is a comment, so it was left alone.

Nothing routes to or imports `VocabularyCreatorPage` today.

## What is in scope

"In scope" means every importer is itself in scope (tests and mocks aside), or, for shared modules, that only this tree calls the member.

### Import graph, from the page down

```
interface/pages/VocabularyCreatorPage.tsx
├── VocabularyCreator.scss
├── interface/components/vocabulary/VerbCreator.tsx
│   ├── VocabularyCreator.scss
│   └── application/useCases/useVerbCreation
│       ├── queries/useSubcategories ── adapters/subcategoryAdapter ── ports/subcategoryPort
│       │                                  └── infrastructure/vocabulary/subcategoryInfrastructure
│       └── units/useVocabulary            [create* members only]
│             └── adapters/vocabularyAdapter ─ createVocabulary
└── interface/components/vocabulary/NonVerbCreator.tsx
    ├── interface/components/CreateTable           [live: Example creator uses it]
    ├── interface/components/VocabularyTable/PaginatedVocabularyTable.tsx
    │   ├── PaginatedVocabularyTable.scss
    │   ├── useCases/types.ts: VocabularyPaginationState
    │   └── DeleteVocabularyRecord.tsx
    │       └── application/units/useVocabularyDeletion
    │           ├── queries/useAllRecordsAssociatedWithVocabularyRecord ─ getRelatedRecords
    │           └── queries/useDeleteVocabularyMutation ─ deleteVocabulary
    └── application/useCases/useNonVerbCreation
        ├── implementations/vocabularyTable (constants, useVocabularyTable)
        ├── queries/useSubcategories
        ├── units/useVocabulary                [createNonVerbVocabulary, creating, creationError]
        └── units/useVocabularyPage ─ getVocabularyBySubcategory, getVocabularyCountBySubcategory
```

Live code that these hooks share, and that is **not** marked: `CreateTable`, `StandardCell`, `useCreateTableState`, `useTableValidation`, the `PasteTable` domain functions, `normalizeError`, and `GHOST_ROW_ID`. The Example creator and editor use them too.

### Files marked whole (paths under `src/hexagon/`)

Interface:

- `interface/pages/VocabularyCreatorPage.tsx`, `interface/pages/VocabularyCreator.scss`
- `interface/components/vocabulary/`: `NonVerbCreator.tsx`, `VerbCreator.tsx`, `VocabularyCreator.scss`, `index.ts`
- `interface/components/VocabularyTable/`: `PaginatedVocabularyTable.tsx`, `PaginatedVocabularyTable.scss`, `DeleteVocabularyRecord.tsx`, `DeleteVocabularyRecord.test.tsx`

Application:

- `application/useCases/useNonVerbCreation/` and `application/useCases/useVerbCreation/` (hooks, types, mocks, index)
- `application/units/useVocabularyPage/` and `application/units/useVocabularyDeletion/` (hooks, mocks, tests, index)
- `application/implementations/vocabularyTable/` (`constants.ts`, `useVocabularyTable.ts`, mock)
- `application/queries/useDeleteVocabularyMutation.ts` (with mock and test), added in PR #444
- `application/queries/useAllRecordsAssociatedWithVocabularyRecord.ts`
- `application/queries/useSubcategories/`, `application/adapters/subcategoryAdapter.ts` (with mock), `application/ports/subcategoryPort.ts`. Only the two creation hooks call `useSubcategories`.

Infrastructure and testing:

- `infrastructure/vocabulary/subcategoryInfrastructure.ts`
- `testing/factories/subcategoryFactories.ts`

### Members marked inside live modules

- `application/units/useVocabulary/useVocabulary.ts`: `createVerbVocabulary`, `createNonVerbVocabulary`, `deleteVocabulary`, `creating`, `creationError`, `deleting`, `deletionError`. `useVocabulary` itself is live: the Example editor and Get Help read `vocabulary`, `loading` and `error`. The mock and the tests for these members carry the marker too.
- `application/ports/vocabularyPort.ts`, with the matching functions in `infrastructure/vocabulary/vocabularyInfrastructure.ts` and members of `application/adapters/vocabularyAdapter.mock.ts`: `getVocabularyBySubcategory`, `getVocabularyCountBySubcategory`, `createVocabulary`, `deleteVocabulary`, `getRelatedRecords`. The infrastructure tests for create and delete in `infrastructure/apiErrorMessages.test.ts` carry the marker.
- `application/useCases/types.ts`: `VocabularyPaginationState`.
- `testing/factories/vocabularyFactories.ts`: `createMockVocabularyRelatedRecords`.
- `application/queries/refetchOnFocus.test.tsx`: the `subcategories` case.
- `src/types/interfaceDefinitions.tsx`: the legacy `Spelling` type and the `spellings` field of the legacy `IdiomVocabulary` and `Vocabulary` types. Nothing imports these. (The legacy `Vocabulary`, `IdiomVocabulary` and `VerbVocabulary` types are unused as a whole, but only the spelling parts belonged to the editor.)
- `src/App.css`: the "Vocabulary Manager Styles" and "Spelling Management Styles" blocks (`.vocabulary-manager`, `.vocabulary-selector`, `.spelling-management`, `.spelling-list`, `.delete-spelling`, `.add-spelling-form`). No component uses these classes.

### Not marked on purpose

- `VocabularyPort.getVocabularyCount` and `useVocabulary().getById`: nothing calls them outside tests and mocks, but the editor didn't either, so they aren't part of this tree.
- `createMockCreateNonVerbVocabulary(List)` and `createMockCreateVerb(List)` in `testing/factories/vocabularyFactories.ts`: unused factories for the editor's command shapes. Safe to delete with the editor.
- Live code: the Example editor, `VocabTagEditor`, `VocabularySearch`, FrequenSay, Get Help vocabulary lookup, `useAllVocabulary`, `useVocabulary` reads, and `getVocabulary` / `getVocabularyById`.

## lcs-api endpoints it called

Paths and scopes come from `@learncraft-spanish/shared` (0.28.0 in this repo), through the infrastructure functions above.

| Call                         | Endpoint                                                         | Scope          | From                                         |
| ---------------------------- | ---------------------------------------------------------------- | -------------- | -------------------------------------------- |
| List subcategories           | `GET /api/vocabulary/subcategories`                              | limitedStudent | `subcategoryInfrastructure.getSubcategories` |
| A page of a subcategory      | `GET /api/vocabulary/by-subcategory/:subcategoryId?page&limit`   | limitedStudent | `getVocabularyBySubcategory`                 |
| Count in a subcategory       | `GET /api/vocabulary/by-subcategory/:subcategoryId/count`        | limitedStudent | `getVocabularyCountBySubcategory`            |
| Create a batch               | `POST /api/vocabulary` with `{ vocabulary: CreateVocabulary[] }` | admin          | `createVocabulary`                           |
| Delete items                 | `DELETE /api/vocabulary` with `{ vocabularyIds: number[] }`      | admin          | `deleteVocabulary`                           |
| Records that go with an item | `GET /api/vocabulary/:id/records`                                | admin          | `getRelatedRecords`                          |

`GET /api/vocabulary` (`getVocabulary`) is also called through `useVocabulary`, but live code uses that too.

## What a rebuild must handle

The vocabulary schema has moved on since this editor was written. Plan: [kc-project, noun tags and spellings, "Later: app changes"](https://github.com/LearnCraft-Spanish/kc-project/blob/main/docs/plans/noun-tags-and-spellings.md#later-app-changes). Types: [lcs-shared#18](https://github.com/LearnCraft-Spanish/lcs-shared/issues/18). Read the CHECK constraints in lcs-api `postgres/schema/vocab_quiz_db/` on `feature/vocabulary-before-kcs`; they win over this summary.

- **Noun gender** on nouns: `masculine`, `feminine`, `ambiguous`, `feminine_el`, `common`, `inflecting`. A `masculine` or `feminine` noun's spellings carry its gender; `feminine_el` spellings carry `feminine`; `common` and `ambiguous` carry none; every spelling of an `inflecting` noun carries one. The database doesn't enforce this, so the editor should check it.
- **Adjective agreement**: `four_forms`, `number_only`, `invariable`, or none.
- **Tags**: items link to `vocabulary_tags`, each with a part of speech (`Noun`, `Article`, `Adjective`, `Pronoun`, `Verb`, `Adverb`, `Preposition`, `Conjunction`, `Interjection`, or none), a tag group and an `appliesWhen`. A tag whose part of speech differs from the item's should **warn without blocking**.
- **Spellings** are objects, not strings: `{ id, value, grammaticalNumber, grammaticalGender, usageNote }`.
  - Number is `singular` or `plural`, or null when the form doesn't show it (_lunes_).
  - Gender is `masculine`, `feminine` or `neuter` (pronouns only), or null.
  - The usage note is optional English text, never blank.
- **Constraints on spellings**: a spelling is unique within its item (exact and case-sensitive) and trimmed and not blank. The same string may belong to several items. A spelling that an example links to can't be deleted on its own; deleting the item still cascades.
- **Example links** now carry an optional spelling, and an example links to an item either with no spelling or through spellings, never both. That is the Example editor's concern, but delete and spelling-edit flows must surface the conflict.
- Creation goes through the API's create endpoint with the new optional `nounGender`, `adjectiveAgreement`, `tagIds` and per-spelling fields. Vocabulary batches are frozen (kc-project ADR 0004).
