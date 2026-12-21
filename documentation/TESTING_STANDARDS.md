# Testing Standards

Policy for what a PR must test and what blocks it. For how to write a hexagon test, use the [`write-hexagon-test`](../.claude/skills/write-hexagon-test/SKILL.md) skill. Why the test setup looks the way it does: [`src/hexagon/testing/DECISIONS.md`](../src/hexagon/testing/DECISIONS.md).

## What a PR must test

- New or changed logic (a hook, a domain function, an adapter) has a test that covers the change.
- A bug fix has a regression test that fails without the fix.
- Config, constants and comment-only changes need no test, unless they change behavior.
- Code that is hard to test is a design signal: separate the logic from the I/O instead of skipping the test.
- There is no coverage threshold. Coverage numbers are informational.

## Blocking rules

The AI tests review blocks a PR on exactly these four. Everything else it raises is a suggestion.

1. New or changed logic without a test that covers the change.
2. A test that mocks its own subject, or cannot fail (for example, it asserts on a mock's return value).
3. A new local `vi.mock` of an adapter or of a module `setupTests.ts` already mocks (check the file), or a new local `vi.mock` of app code whose factory does not return that module's `.mock.ts` mock.
4. A new adapter, query or coordinator without its `.mock.ts`.

## Mocking standard

Every mock comes from a `.mock.ts` file next to its hook, exports `{ mock, override, reset }`, and starts on happy-path defaults. A test changes only what it cares about with `override*()`.

- **Adapters and a few shared hooks are mocked globally.** [`setupTests.ts`](../src/hexagon/testing/setupTests.ts) mocks every adapter, the app's boundary with the outside, and a few coordinators, queries and units that many modules reach (read the file for the list). Tests change them with `override*()` and never `vi.mock` them again; the global `afterEach` resets them. A new adapter's mock is registered there.
- **Other app hooks are mocked in the test file.** A test may `vi.mock` a use case, unit, query or coordinator its subject calls, as long as the factory returns that hook's `.mock.ts` mock, for example `vi.mock('@application/useCases/useX', () => ({ useX: () => mockUseX() }))`. Change it with `override*()` and call its `reset*()` in the file's own `beforeEach` or `afterEach`: the global reset does not know about it. This is how a page or component test runs against its mocked use case.
- **`vi.mock` is fine for third-party libraries** (for example `react-router-dom`, `react-toastify`).
- **Existing local `vi.mock`s that break these rules stay as they are**, for example an inline factory with no `.mock.ts`. This is a ratchet: it applies to new code, and no backfill is required.
- **Do not mock the domain.** Test domain logic directly.
- **`.mock.ts` files are required** for adapters, queries and coordinators, because other layers' tests mock them. A unit or use case gets one only when a consumer's test needs it.
- **Mock files are typed.** `no-untyped-mocks` lints `*.mock.ts` and `*.mock.tsx`. Test files are not covered.

### What a test may import

The rule is in [`testing/BOUNDARIES.md`](../src/hexagon/testing/BOUNDARIES.md#what-test-and-mock-files-may-import) and enforced by lint.

### What each layer tests

| Layer          | Tests                                                                                                                   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Domain         | Unit tests on pure logic. Definitions need none.                                                                        |
| Application    | Unit tests for units, queries and adapters. Use cases get unit and integration tests against mocked adapters and units. |
| Ports          | None of their own; covered through adapter and query tests.                                                             |
| Interface      | Units unit-tested; pages and parent components integration-tested against mocked use cases.                             |
| Infrastructure | Its own tests only, with `fetch` or the HTTP client faked.                                                              |
| Composition    | None; some providers need mocks.                                                                                        |

## What CI runs

| Job            | Command                 | Config                                                                                                                                                                             |
| -------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test`         | `pnpm run test`         | [`vitest.config.ts`](../vitest.config.ts): legacy code, with coverage excluding `src/hexagon`.                                                                                     |
| `test-hexagon` | `pnpm run test:hexagon` | [`vitest.config-hexagon.ts`](../vitest.config-hexagon.ts): `**/hexagon/**` tests, with coverage excluding infrastructure, composition, ports, types, testing, mocks and constants. |

Both jobs are in [`ci.yml`](../.github/workflows/ci.yml) and must pass before merge to `staging`.

## Mutation testing

Stryker runs only in the scheduled CI jobs `mutate.yml` and `mutate-hexagon.yml`. Agents never run `pnpm mutate`, `pnpm mutate:hexagon` or `stryker`.

## Test quality

- Name tests for the behavior they verify.
- Tests are deterministic: no timing dependence, no flaky tests.
- No skipped tests without a written reason.
- Colocate `x.test.ts` and `x.mock.ts` with `x.ts`.

## Exceptions

Experimental code may merge to `staging` without tests when it is clearly marked (`EXPERIMENTAL_` or a TODO) and a test task is tracked separately before it ships.
