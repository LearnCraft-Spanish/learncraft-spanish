---
name: migrate-legacy-table-to-hexagon
description: Moves one legacy table hook from outside `src/hexagon/` into the hexagonal architecture, using domain types and route contracts from `@learncraft-spanish/shared`. Use when asked to "migrate [table] table", "move [table] into hexagon", or to retire one of the legacy hooks in `src/hooks/VocabQuizDbData/` or `src/hooks/StudentRecordsData/`. Asks which database when the table name exists in both.
disable-model-invocation: true
argument-hint: '[table name] [vocabQuizDb | studentRecords]'
---

# Migrate a legacy table to the hexagon

Moves one table's data access from legacy `src/hooks/` into `src/hexagon/`. Interface work (UI components) is out of scope: this skill covers data paths and domain types only. It usually runs as a sub-task of a parent agent that drives the sequencing.

The reference implementation is the PMF survey frequency chain. Read these files and copy their shape instead of inventing one:

| Layer          | File                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------ |
| Port           | `src/hexagon/application/ports/pmfSurveyFrequencyPort.ts`                                  |
| Infrastructure | `src/hexagon/infrastructure/pmfSurveyFrequencyInfrastructure.ts`                           |
| Adapter        | `src/hexagon/application/adapters/pmfSurveyFrequencyAdapter.ts` and `.mock.ts`             |
| Query          | `src/hexagon/application/queries/usePMFSurveyFrequencyQuery.ts`, `.mock.ts` and `.test.ts` |

## Step 0: resolve the target

The legacy table hooks that remain are:

| Database         | Legacy hooks                                                                                                                |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `vocabQuizDb`    | `src/hooks/VocabQuizDbData/`: `useStudentsTable.ts`, `useVqdLessonsTable.ts`, `useQuizGroupsTable.ts`, `useQuizzesTable.ts` |
| `studentRecords` | `src/hooks/StudentRecordsData/`: `useLessonsTable.ts`, `useCoursesTable.ts`                                                 |

If the table name exists in both databases (today: `lessons`) and the database was not given, stop and ask which one. Do not go on without a clear `(table, database)` pair. Some hexagon code already covers courses and quiz groups, so check `src/hexagon/` for the table before you start.

## Phase 1: audit the legacy code

Search outside `src/hexagon/` for everything that touches the table: the hook and its `queries/BackendFunctions.ts`, `src/hooks/CoachingData/`, `src/hooks/AdminData/`, `src/components/`, `src/sections/`, `src/functions/`, and legacy types in `src/types/`. Legacy data access looks like:

- `getFactory`, `newPostFactory` or `newPutFactory` calls, and hardcoded API path strings.
- Imports from `src/types/DatabaseTables`, `src/types/interfaceDefinitions` or `src/components/DatabaseTables/*/types`.
- `useQuery` or `useMutation` outside `src/hexagon/application/queries/`, and toasts inside data hooks.

Report to the parent agent: the legacy files, the API paths, the legacy types and whether each belongs in `@learncraft-spanish/shared` (used by frontend and backend) or in `src/hexagon/domain/` (frontend only), the route contracts needed in shared, and every legacy consumer of those types.

Stop here. The parent agent or a human defines the contracts in `lcs-shared`, publishes a version and runs `pnpm update-shared`. Resume only when told it is installed.

## Phase 2: build inside-out

Read `documentation/FEATURE_WORKFLOW.md` and `documentation/MIGRATION_GUIDE.md`, then the `BOUNDARIES.md` of each layer you touch. Build in this order, following the PMF files above:

1. **Domain** (`src/hexagon/domain/`), only for frontend-only types. Derive them from the shared types. Do not copy legacy types.
2. **Port** (`application/ports/`): a pure TypeScript interface over shared and domain types.
3. **Infrastructure** (`infrastructure/`): implement the port with `createHttpClient` and the shared endpoint constants. Never hardcode path strings.
4. **Adapter** (`application/adapters/`): a thin hook that wires config and auth into the infrastructure factory.
5. **Queries** (`application/queries/`): one TanStack Query hook per resource, with an explicit return type. No business logic and no toasts.
6. **Use case** (`application/useCases/`), only if the data is composed with other queries for one interface purpose.
7. **Legacy consumers.** Make the minimal changes that keep the legacy UI compiling with the new types: update imports, adjust changed shapes, and update or remove aliases in `src/types/DatabaseTables.ts`. Do not refactor legacy components into the hexagon here. Flag any consumer that needs deep rework to the parent agent. Run `pnpm validate:ai` after each batch to surface type errors early.

## Phase 3: tests

Follow `documentation/TESTING_STANDARDS.md` for what the PR must test and `src/hexagon/testing/README.md` for how to mock. As the PMF files do, add a colocated `*.mock.ts` for the adapter and the query hooks, and a query test that covers the loading, success and error states.

## Phase 4: cleanup and handoff

Do not delete legacy files unless the parent agent says to; legacy UI may still use them. List which legacy files become deletion candidates once their consumers are migrated. Run `pnpm validate:ai` and `pnpm test:hexagon:ai`, and report any failure with its full output.

## Reference

- `src/hexagon/ARCHITECTURE.md` and the `BOUNDARIES.md` of each layer (the authority on layer rules)
- `documentation/MIGRATION_GUIDE.md`, `documentation/FEATURE_WORKFLOW.md`, `documentation/TESTING_STANDARDS.md`
