# Hexagon architecture

`src/hexagon/` is where all new code goes. It is a pragmatic version of ports and adapters for React: six layers, with dependencies pointing inward. This file is a router. Rules live in each layer's `BOUNDARIES.md`, and the reasons live in `DECISIONS.md`.

## The six layers

- `domain/`: pure functions and types. No React, no IO, no state.
- `application/`: runtime behavior as hooks. Use cases, units, queries, coordinators, ports and adapters.
- `infrastructure/`: the thinnest wrapper over an outside service (HTTP, auth, storage), shaped to match an application port.
- `interface/`: React components, pages, UI-only hooks and styles.
- `composition/`: React providers, the context objects they fill, and the root wiring.
- `testing/`: global mocks, factories and mock utilities. See [`testing/README.md`](./testing/README.md).

## Legacy

Code outside `src/hexagon/` (the legacy folders listed in [`BOUNDARIES.md`](./BOUNDARIES.md)) is frozen. Legacy may import the hexagon, and the hexagon never imports legacy. Lint enforces it, and [`DECISIONS.md`](./DECISIONS.md) explains why. Migrate legacy code when you touch it, as described in [MIGRATION_GUIDE](../../documentation/MIGRATION_GUIDE.md).

## Dependency rules

The one table is the allowed-imports table in [`application/BOUNDARIES.md`](./application/BOUNDARIES.md#allowed-imports), introduced by [`BOUNDARIES.md`](./BOUNDARIES.md). `pnpm lint` enforces it, and a new violation fails CI. Read the table there instead of a copy here.

## How a request flows

Server data goes through TanStack Query. A page never calls `fetch`, and a mutation invalidates the queries it affects.

1. A page in `interface/pages/` calls one use case, for example `useHomeView` in `application/useCases/useHomeView.ts` ([`Home.tsx`](./interface/pages/Home/Home.tsx)).
2. The use case composes units, coordinators and queries.
3. A query in `application/queries/`, such as `useAllVocabulary.ts`, calls a port through an adapter hook.
4. The adapter, such as `application/adapters/vocabularyAdapter.ts`, builds the infrastructure with the API URL and auth.
5. The infrastructure, such as `infrastructure/vocabulary/vocabularyInfrastructure.ts`, calls the API through `infrastructure/http/client.ts`.

Shared state that is not server data lives in coordinators, such as `useActiveStudent` in `application/coordinators/hooks/`, with their contexts and providers in the neighbouring folders. State for one component stays in that component.

## Read X when Y

| When you                         | Read                                                                                                                                                                                                                                                                                                       |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| touch any layer                  | that layer's `BOUNDARIES.md` (and its `DECISIONS.md`, where one exists): [`domain/`](./domain/BOUNDARIES.md), [`application/`](./application/BOUNDARIES.md), [`infrastructure/`](./infrastructure/BOUNDARIES.md), [`interface/`](./interface/BOUNDARIES.md), [`composition/`](./composition/BOUNDARIES.md) |
| work in an `application/` folder | the folder's `BOUNDARIES.md`: `useCases/`, `units/`, `queries/`, `coordinators/`, `adapters/`, `ports/`                                                                                                                                                                                                    |
| write a test or a `.mock.ts`     | [`testing/README.md`](./testing/README.md) and the [`write-hexagon-test`](../../.claude/skills/write-hexagon-test/SKILL.md) skill                                                                                                                                                                          |
| copy a pattern                   | [COMMON_PATTERNS](../../documentation/COMMON_PATTERNS.md)                                                                                                                                                                                                                                                  |
| decide why a rule exists         | [`DECISIONS.md`](./DECISIONS.md), then [ENGINEERING_DOCTRINE](../../documentation/ENGINEERING_DOCTRINE.md)                                                                                                                                                                                                 |
| touch the vocabulary editor      | [`documentation/deprecated/vocabulary-editor.md`](../../documentation/deprecated/vocabulary-editor.md): it is unrouted and its code is marked deprecated                                                                                                                                                   |

## Where new code goes

- A business rule that is a pure function: `domain/`.
- A hook that one page needs: `application/useCases/`. A reusable hook: `application/units/`.
- Data fetching: `application/queries/`. Shared state: `application/coordinators/`.
- A call to an outside service: a port in `application/ports/`, an implementation in `infrastructure/`, and an adapter in `application/adapters/`.
- A component or page: `interface/components/` or `interface/pages/`.
- A provider or context: `composition/`.
