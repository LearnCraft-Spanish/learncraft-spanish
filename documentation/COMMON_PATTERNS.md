# Common patterns

Where to copy a pattern from. Each one links to a real file. Layer rules are in each layer's `BOUNDARIES.md`, indexed by [`ARCHITECTURE.md`](../src/hexagon/ARCHITECTURE.md). Test policy is in [TESTING_STANDARDS](./TESTING_STANDARDS.md).

## Hexagon patterns

- **Port**: a type that describes an outside service, with no implementation. See [`vocabularyPort.ts`](../src/hexagon/application/ports/vocabularyPort.ts).
- **Infrastructure**: a plain factory that takes the API URL and auth, and returns an object matching its port. See [`vocabularyInfrastructure.ts`](../src/hexagon/infrastructure/vocabulary/vocabularyInfrastructure.ts).
- **Adapter**: a thin hook that builds the infrastructure with config and auth, and returns the port. See [`vocabularyAdapter.ts`](../src/hexagon/application/adapters/vocabularyAdapter.ts).
- **Query**: a TanStack Query hook that calls an adapter. See [`useAllVocabulary.ts`](../src/hexagon/application/queries/useAllVocabulary.ts).
- **Use case**: one hook per page that composes units, coordinators and queries, with an exported result type. See [`useHomeView.ts`](../src/hexagon/application/useCases/useHomeView.ts).
- **Page**: calls its use case once and renders the result. See [`Home.tsx`](../src/hexagon/interface/pages/Home/Home.tsx).
- **Coordinator**: shared state, held by a provider and read through a hook. See [`useActiveStudent.ts`](../src/hexagon/application/coordinators/hooks/useActiveStudent.ts).
- **Pure domain function**: no React and no IO. See [`srs.ts`](../src/hexagon/domain/srs.ts).

## Test patterns

- **Mock for an adapter**: [`courseAdapter.mock.ts`](../src/hexagon/application/adapters/courseAdapter.mock.ts).
- **Mock for a use case**: [`useHomeView.mock.ts`](../src/hexagon/application/useCases/useHomeView.mock.ts).
- **Query test**: [`useAllVocabulary.test.ts`](../src/hexagon/application/queries/useAllVocabulary.test.ts).
- **Use case test**: [`useHomeView.test.ts`](../src/hexagon/application/useCases/useHomeView.test.ts).
- **Factories and mock helpers**: [`testing/`](../src/hexagon/testing/README.md). How to write a test or mock is in the `write-hexagon-test` skill.

## Conventions

- **Names**: hooks are `useThing.ts`, components are `Thing.tsx`, and a test or mock sits next to its file as `useThing.test.ts` or `useThing.mock.ts`.
- **One use case per page**: [`interface/BOUNDARIES.md`](../src/hexagon/interface/BOUNDARIES.md).
- **Explicit return types on application hooks**: [`application/BOUNDARIES.md`](../src/hexagon/application/BOUNDARIES.md). `pnpm lint` enforces it.
- **Imports**: use the path aliases (`@domain`, `@application`, `@infrastructure`, `@interface`, `@composition`, `@testing`, `@config`) defined in `vite.config.ts`. The hexagon bans relative imports except stylesheets (`eslint.config.js`).
- **Barrels**: a folder's `index.ts` is its public entry. The hexagon uses `export *` in many of them, for example [`myFlashcards/index.ts`](../src/hexagon/interface/components/myFlashcards/index.ts).
- **Styling**: new student UI uses colocated `*.module.scss` and `var(--lcs-*)` tokens. The rules are in [`interface/BOUNDARIES.md`](../src/hexagon/interface/BOUNDARIES.md) and [`interface/styles/README.md`](../src/hexagon/interface/styles/README.md).
