# Hexagon testing

Shared test infrastructure for `src/hexagon/`: global mocks, factories and mock utilities.

- **Policy** (what to test, what blocks a PR): [`documentation/TESTING_STANDARDS.md`](../../../documentation/TESTING_STANDARDS.md)
- **How to write a test or a mock**: the [`write-hexagon-test`](../../../.claude/skills/write-hexagon-test/SKILL.md) skill
- **Why it is built this way**: [`DECISIONS.md`](./DECISIONS.md)

## Contents

| Path                                                                           | Purpose                                                                                                                                                                                |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`setupTests.ts`](./setupTests.ts)                                             | Global setup for `vitest.config-hexagon.ts`: global mocks with happy-path defaults, and an `afterEach` that clears mocks, resets the mocks and the QueryClient, and cleans up the DOM. |
| [`factories/`](./factories)                                                    | Zod-schema factories (`createMock*`, `createMock*List`) built on `@learncraft-spanish/shared` schemas.                                                                                 |
| [`utils/createOverrideableMock.ts`](./utils/createOverrideableMock.ts)         | Mock for an object of functions. Returns `{ mock, override, reset }`.                                                                                                                  |
| [`utils/createOverrideableMockHook.ts`](./utils/createOverrideableMockHook.ts) | Mock for a hook. Returns `{ mock, override, reset }`.                                                                                                                                  |
| [`utils/`](./utils)                                                            | Other helpers: `factoryTools`, `testQueryClient`, `overrideAuthAndAppUser`, `typedMock`.                                                                                               |
| [`providers/`](./providers)                                                    | Test wrappers such as `TestQueryClientProvider`.                                                                                                                                       |

## Running

The hexagon suite uses `vitest.config-hexagon.ts`; the legacy suite uses `vitest.config.ts` and `tests/setupTests.ts`.

```bash
pnpm test:hexagon:ai <path>   # one file or folder, once
pnpm test:hexagon             # whole hexagon suite with coverage
```

`setupTests.ts` is shared by every hexagon test: change it only with the codebase owner.
