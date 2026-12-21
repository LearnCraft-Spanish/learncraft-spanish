# Use Cases Boundaries

## What is This?

Use cases are **compositions of multiple hooks** (units, coordinators, queries) for one particular interface purpose, usually a full page. They coordinate multiple application hooks to provide a complete API for a specific interface component.

## Responsibility

Composing multiple hooks for interface purposes:

- Compose multiple units, coordinators, and queries
- Provide a complete API for one interface purpose (typically a page)
- Handle orchestration across multiple hooks
- Manage state that spans multiple units
- Expose cohesive interface for interface layer

## ⚠️ Critical Rules

### ✅ DO

- Compose multiple hooks (units, coordinators, queries)
- Serve one interface purpose (usually a full page)
- Use explicit return types for all hooks
- Provide complete APIs for interface components
- Handle orchestration across multiple hooks

### ❌ DON'T

- **NO direct infrastructure imports** (use adapters)
- **NO rendering logic** (no JSX, no components)
- **NO classes or OOP** (functions/hooks only)
- **NO pure business logic** (that belongs in domain/)
- **NO query logic** (use queries/ directory for data fetching)
- **NO single-unit functionality** (that belongs in units/)

## Dependency rules

See the [allowed-imports table](../BOUNDARIES.md#allowed-imports) in `application/BOUNDARIES.md`; the lint enforces it.

In short: a use case composes units, coordinators, queries and adapters, and may import only files in its own use-case folder. It never imports another use case, and it never imports `interface/`. Shared prop and return types that interface also needs live in `useCases/types.ts`.
