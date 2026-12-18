# Ports Boundaries

## What is This?

Ports define **interfaces for external dependencies** that infrastructure must implement. See DECISIONS.md for why ports exist as a separate concept.

## Responsibility

Type definitions for external dependencies:

- Define interfaces that infrastructure must implement
- Specify required behavior without implementation
- Document expected contracts

## ⚠️ Critical Rules

### ✅ DO

- Define pure TypeScript interfaces/types
- Keep ports focused and minimal
- Use domain types from `@learncraft-spanish/shared` and `hexagon/domain` in port definitions
- Match infrastructure capabilities realistically

### ❌ DON'T

- **NO implementation details** (pure types only)
- **NO default implementations** (that's adapters/infrastructure)
- **NO business logic** (pure interface definitions)
- **NO React hooks or components** (just types)
- **NO classes** (TypeScript interfaces/types only)
- **NO imports from infrastructure** (would break dependency rule)
- **NO imports from other hexagon layers** (except shared types)

## Dependency rules

See the [allowed-imports table](../BOUNDARIES.md#allowed-imports) in `application/BOUNDARIES.md`; the lint enforces it.

In short: a port is a pure type. It may import domain and `@learncraft-spanish/shared`, nothing else. Infrastructure implements ports; adapters hand them to the application.
