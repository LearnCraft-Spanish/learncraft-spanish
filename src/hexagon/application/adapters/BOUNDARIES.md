# Adapters Boundaries

## What is This?

Adapters are **boundary enforcers** that call infrastructure into explicit port interfaces. They do basically nothing - just ensure infrastructure matches application-defined ports. The infrastructure layer is the real adapter (adapting external services). Adapters exist **for the boundaries** - to enforce architectural separation.

## Responsibility

Enforcing boundaries between infrastructure and application:

- Call infrastructure implementations
- Ensure infrastructure matches port interfaces
- Convert non-React infrastructure into React hooks
- Keep React dependencies out of infrastructure

## ⚠️ Critical Rules

### ✅ DO

- Keep adapters **thin** (minimal code, no logic)
- Match port interfaces exactly
- Use infrastructure implementations

### ❌ DON'T

- **NO business logic** (that belongs in use-cases/units)
- **NO complex transformations** (that belongs in application layer)
- **NO orchestration** (that's use-cases' job)
- **NO filtering, sorting, calculations** (business logic)
- **NO rendering logic** (no JSX, no components)
- **NO classes or OOP** (functions/hooks only)
- **NO direct HTTP calls** (use infrastructure)

## Dependency rules

See the [allowed-imports table](../BOUNDARIES.md#allowed-imports) in `application/BOUNDARIES.md`; the lint enforces it.

In short: an adapter may import ports and infrastructure (the documented exception, see `DECISIONS.md`), and other adapters. Nothing else in application. The non-data adapters, which units may call directly, are the auth, localStorage, cookie, audio and errorReporting adapters.
