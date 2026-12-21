---
name: write-hexagon-test
description: How to write or change a test under `src/hexagon/`: choosing the mock, `override*()`, factories, creating a `.mock.ts`, and running one file. Use when adding or editing a `*.test.ts(x)` or `*.mock.ts(x)` in the hexagon, or when a hexagon test fails on a mock.
---

# Write a hexagon test

Policy (what must be tested, what blocks a PR) is in [TESTING_STANDARDS](../../../documentation/TESTING_STANDARDS.md). This skill is the how-to. The rationale is in [`testing/DECISIONS.md`](../../../src/hexagon/testing/DECISIONS.md).

## Steps

1. **Find the subject's layer.** Domain: test directly, no mocks. Application and interface: continue below.
2. **Rely on the global mocks.** [`setupTests.ts`](../../../src/hexagon/testing/setupTests.ts) already mocks every adapter and a few coordinators, queries and units. Read the file for the list. Do not re-mock those modules with a local `vi.mock`.
3. **Override only what the test needs.** Import `overrideMock<Name>` from the hook's `.mock.ts` and call it with the fields that differ. Example: [`useAllCoursesQuery.test.ts`](../../../src/hexagon/application/queries/useAllCoursesQuery.test.ts).
4. **Build data with factories** from [`testing/factories/`](../../../src/hexagon/testing/factories), for example `createMockVocabularyList`. Pass overrides for the fields the assertion depends on.
5. **Assert on behavior of the subject.** The test must be able to fail if the subject breaks.
6. **Run the file:** `pnpm test:hexagon:ai <path>`. Run `pnpm test:hexagon:ai` for the whole hexagon suite.

## Choosing the mock

| The test needs                                  | Use                                                                                                                           |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| An adapter, coordinator, query or unit hook     | That hook's `.mock.ts` (`mock`, `override*`, `reset*`)                                                                        |
| A third-party library (`react-router-dom`, ...) | `vi.mock` in the test file                                                                                                    |
| A hook not mocked globally                      | Register its `.mock.ts` in `setupTests.ts` (a `vi.mock` of the module returning the mock, plus its reset), then `override*()` |
| An authenticated user                           | [`overrideAuthAndAppUser.ts`](../../../src/hexagon/testing/utils/overrideAuthAndAppUser.ts)                                   |

Existing test files that locally `vi.mock` app code stay as they are; see [TESTING_STANDARDS](../../../documentation/TESTING_STANDARDS.md#mocking-standard) for the rule.

## Writing a `.mock.ts`

Required for every new adapter, query and coordinator. Place it beside the hook as `x.mock.ts`.

- **Object-returning mock (adapters, ports):** `createOverrideableMock<Port>(defaults)` from [`createOverrideableMock.ts`](../../../src/hexagon/testing/utils/createOverrideableMock.ts). Example: [`courseAdapter.mock.ts`](../../../src/hexagon/application/adapters/courseAdapter.mock.ts).
- **Hook mock (hooks returning a result object):** `createOverrideableMockHook<Params, Result>(defaults)` from [`createOverrideableMockHook.ts`](../../../src/hexagon/testing/utils/createOverrideableMockHook.ts). Example: [`useHomeView.mock.ts`](../../../src/hexagon/application/useCases/useHomeView.mock.ts).
- Both return `{ mock, override, reset }`. Export them as `mock<Name>`, `overrideMock<Name>` and `resetMock<Name>`, and add a default export of the mock.
- Type the defaults with the real port or result type, so a shape change fails at compile time. `no-untyped-mocks` lints this.
- Import domain types and schemas from `@learncraft-spanish/shared`.
- To make the mock global, add it to `setupTests.ts`: a `vi.mock` of the module returning the mock, and its `reset` in the global reset list.

## Use cases

A use case composes units and coordinators, so its test runs against those hooks' mocks and overrides them per case with `override*()`. The use case's own `.mock.ts` (only when an interface test consumes it) follows the hook-mock form above. Consumers then call `overrideMockUse<Name>({ ... })`. Example: [`useHomeView.mock.ts`](../../../src/hexagon/application/useCases/useHomeView.mock.ts).

## Infrastructure

Infrastructure has its own tests, for example [`quizSessionInfrastructure.test.ts`](../../../src/hexagon/infrastructure/quizSessionInfrastructure.test.ts). No other test imports infrastructure.
