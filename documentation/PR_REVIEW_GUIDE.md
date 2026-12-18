# PR Review Guide

_What a reviewer (an agent or the codebase owner) checks. Process, size and description rules live in [`PR_STANDARDS.md`](./PR_STANDARDS.md); this guide does not restate them._

Review in this order. Cite the rule you apply instead of restating it. Mark each comment **Blocking** (fix before merge), **Suggestion** or **Question**.

## 1. Scope

- The PR does what its tickets' acceptance criteria ask, and nothing unrelated. The AI Review check covers the ticket match; confirm what it cannot see from the diff.
- Size and description follow [`PR_STANDARDS.md`](./PR_STANDARDS.md#size).
- CI is green.

## 2. Tests

Review against [`TESTING_STANDARDS.md`](./TESTING_STANDARDS.md): the blocking rules, the mocking standard and test quality.

## 3. Architecture

`BOUNDARIES.md` files (`src/hexagon/**/BOUNDARIES.md`) are authoritative, not the linter. For each changed file, read the `BOUNDARIES.md` of its layer and subfolder.

Lint catches import direction. Check by hand what it cannot:

- Business logic in components instead of the domain.
- Orchestration in components instead of use cases.
- Branching or transformation in infrastructure adapters.
- Semantic violations that pass the import rules.

Also check:

- Pages call exactly one use case hook, and hooks have explicit return types.
- Server data goes through TanStack Query, and mutations invalidate related queries ([`ARCHITECTURE.md`](../src/hexagon/ARCHITECTURE.md#how-a-request-flows)).
- No new entries in `eslint-suppressions.json`.

## 4. Code quality

- Names and structure follow [`COMMON_PATTERNS.md`](./COMMON_PATTERNS.md).
- No `any` or `@ts-ignore` without a stated reason.
- Async work has error handling, and the UI shows loading and error states.
- Comments explain why; no commented-out code or debug output.
- `DOMAIN_GLOSSARY.md` is updated when the PR introduces a domain concept.

## 5. Security and performance

- No secrets, and user input is validated; no `eval`, `innerHTML` or `dangerouslySetInnerHTML` without a reason.
- Protected routes require authentication.
- Expensive work is memoized, queries have a sensible `staleTime`, and long lists are virtualized.

## 6. Decide

Approve when the acceptance criteria are met, CI is green and no Blocking comment is open. Request changes otherwise.
