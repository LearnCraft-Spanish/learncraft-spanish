# Application Layer Boundaries

## What is this?

The application layer holds runtime behavior and orchestration: the workflows that coordinate data between the domain and the outside world. Most of the business logic lives here for now (see "Why the domain is anemic for now" in [`DECISIONS.md`](../DECISIONS.md)).

## Structure

```
application/
├── useCases/     - Compose hooks for one interface purpose, usually a page
├── units/        - Reusable, composable logic hooks
├── queries/      - Data fetching and mutation hooks (TanStack Query)
├── coordinators/ - Shared state and cross-cutting concerns
├── adapters/     - Thin hooks that give infrastructure to the application through ports
├── ports/        - Type definitions for external dependencies
├── utils/        - Helper functions shared inside the layer
└── types/        - Types shared inside the layer
```

`utils/` and `types/` are documented helper folders. `implementations/` is being merged into `units/`; the lint already treats it as `units/`, and the file moves are tracked separately.

## Rules

Do:

- Use React hooks for runtime behavior and state.
- Give every hook an explicit return type.
- Compose domain functions for business logic.

Do not:

- Render anything: no JSX, no components. Hooks only.
- Use classes. Functions and hooks only.
- Import `infrastructure/` directly. Go through ports and adapters.

## Allowed imports

This is the one table of import rules for the application layer. The folder `BOUNDARIES.md` files link here. The lint in `eslint-rules/boundaries.js` encodes it.

Every row may also import `domain/` and its own folder. A use case may import only files in its **own** use-case folder (`useCases/ExampleSearch/` may import `useCases/ExampleSearch/`, not `useCases/TextQuiz/`).

| From             | May import                                                                                                  | May not import                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `useCases`       | units, coordinators, queries, adapters                                                                      | another use case                                                                   |
| `units`          | units, queries, coordinators, and the non-data adapters (auth, localStorage, cookie, audio, errorReporting) | data adapters (vocabulary, quiz, and so on): go through a query instead. Use cases |
| `queries`        | adapters, coordinators                                                                                      | units, use cases                                                                   |
| `coordinators`   | queries, adapters, `composition/context/` (the existing exception, see the coordinators `DECISIONS.md`)     | units, use cases, interface                                                        |
| `adapters`       | ports, infrastructure                                                                                       | everything else in application                                                     |
| `ports`          | domain, `@learncraft-spanish/shared`                                                                        | other application folders, infrastructure                                          |
| `utils`, `types` | domain, each other                                                                                          | the other application folders                                                      |

The application layer as a whole never imports `interface/`. Types that both layers need move inward into the application layer; `EditableTableUseCaseProps` in `useCases/types.ts` is the pattern. `useCases/types.ts` may be imported by use cases and by interface.

Not in the table, but encoded in the lint (confirm or change them in `eslint-rules/boundaries.js`): `utils/`, `types/` and `useCases/types.ts` may be imported from every application folder except `ports` and `adapters`; every layer except `ports` and `domain` may import `@config`; domain test files may import `@testing`.

Outside application: `interface/` may use use cases, units and coordinators, and never queries or adapters (see `interface/BOUNDARIES.md`). Application code never reaches `composition/` except the coordinator exception above.

## Folder files

- [`useCases/BOUNDARIES.md`](./useCases/BOUNDARIES.md)
- [`units/BOUNDARIES.md`](./units/BOUNDARIES.md)
- [`queries/BOUNDARIES.md`](./queries/BOUNDARIES.md)
- [`coordinators/BOUNDARIES.md`](./coordinators/BOUNDARIES.md)
- [`adapters/BOUNDARIES.md`](./adapters/BOUNDARIES.md)
- [`ports/BOUNDARIES.md`](./ports/BOUNDARIES.md)
