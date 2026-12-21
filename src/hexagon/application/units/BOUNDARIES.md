# Units Boundaries

## What is This?

Units are **reusable, composable logic hooks** with single responsibilities. They provide building blocks that use-cases compose into complete workflows.

## Responsibility

Reusable, focused functionality:

- Handle specific, focused functionality
- Provide composable building blocks
- Manage local state (not shared across features)
- Are reused across different use-cases

## ⚠️ Critical Rules

### ✅ DO

- Keep single responsibility (one focused task)
- Make hooks composable and reusable
- Use React hooks for local state
- Use explicit return types for all hooks
- Return focused, typed interfaces

### ❌ DON'T

- **NO complete workflows** (that's use-cases' job)
- **NO global state** (use coordinators for that)
- **NO pure logic** (belongs in domain)
- **NO infrastructure imports** (use adapters)
- **NO rendering logic** (no JSX, no components)
- **NO classes or OOP** (functions/hooks only)

## Dependency rules

See the [allowed-imports table](../BOUNDARIES.md#allowed-imports) in `application/BOUNDARIES.md`; the lint enforces it.

In short: a unit may import other units, queries, coordinators and the non-data adapters (auth, localStorage, cookie, audio, errorReporting). It goes through a query for anything from a data adapter, and never imports a use case.
