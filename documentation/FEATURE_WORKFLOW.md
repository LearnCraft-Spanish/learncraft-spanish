# Feature Development Workflow

_How to build a feature, from ticket to PR._

Patterns: [`COMMON_PATTERNS.md`](./COMMON_PATTERNS.md). Architecture: [`ARCHITECTURE.md`](../src/hexagon/ARCHITECTURE.md). Data flow: [`DATA_FLOW.md`](./DATA_FLOW.md).

## Before you start

1. Read the ticket's acceptance criteria and decisions.
2. Check [`DOMAIN_GLOSSARY.md`](./DOMAIN_GLOSSARY.md) for the terms you will use.
3. Read the `BOUNDARIES.md` of every layer you will touch (`src/hexagon/**/BOUNDARIES.md`).
4. Work in a worktree cut from `staging` ([`PR_STANDARDS.md`](./PR_STANDARDS.md#the-flow)).

## Build order

Build inside-out, one layer at a time, with each layer's tests written alongside it. A layer is done when its tests pass and `pnpm validate:ai` is green.

1. **Domain**: types, validation, pure business functions.
2. **Application**: the port in `application/ports/`, then queries and mutations, then the use case hook.
3. **Infrastructure**: the HTTP adapter that implements the port.
4. **Interface**: components and the page, which calls exactly one use case.
5. **Composition**: usually no change.

Code structure: [`COMMON_PATTERNS.md`](./COMMON_PATTERNS.md). Test rules: [`TESTING_STANDARDS.md`](./TESTING_STANDARDS.md); for how to write a test or `.mock.ts`, use the `write-hexagon-test` skill.

## Validate

```bash
pnpm validate:ai        # lint + format + typecheck
```

CI runs the tests. Check UI changes in the browser before you open the PR.

## Submit

Follow [`PR_STANDARDS.md`](./PR_STANDARDS.md).
