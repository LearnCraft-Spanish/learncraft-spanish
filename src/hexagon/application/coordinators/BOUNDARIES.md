# Coordinators Boundaries

## What is This?

Coordinators manage **global shared state and cross-cutting concerns** that are used by multiple use-cases across the application. They provide a single source of truth for application-wide state and lifecycle management.

## Responsibility

Shared state and cross-cutting coordination:

- Manage application-wide shared state
- Coordinate between multiple use-cases
- Handle global lifecycle events
- Provide cross-cutting functionality
- Maintain consistent state across features
- Provide React context for state sharing

## Structure

```
coordinators/
├── hooks/       - Coordinator hooks (useActiveStudent, etc.)
├── providers/   - React context providers
└── contexts/    - Context type definitions
```

## ⚠️ Critical Rules

### ✅ DO

- Manage truly shared state (used across multiple features)
- Provide React context for state sharing
- Use explicit return types for all hooks
- Import provider-accessing hooks from `composition/context/` (exception to dependency rule - see ARCHITECTURE.md)

### ❌ DON'T

- **NO business logic** (coordination only, logic belongs in use-cases/units)
- **NO feature-specific state** (that belongs in use-cases)
- **NO local component state** (that belongs in interface)
- **NO orchestration** (that's use-cases' job)
- **NO rendering logic** (no JSX, no components in hooks)
- **NO classes or OOP** (functions/hooks only)
- **NO direct infrastructure imports** (use adapters)

## Dependency rules

See the [allowed-imports table](../BOUNDARIES.md#allowed-imports) in `application/BOUNDARIES.md`; the lint enforces it.

In short: a coordinator may import queries, adapters and `composition/context/`. It never imports units, use cases or interface.

The context hooks `useModal` and `useContextualMenu` belong in `composition/context/`, so the exception covers them. Coordinators import context hooks only, never providers.
