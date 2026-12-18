# Infrastructure Layer Boundaries

## What is This?

The infrastructure layer implements **external IO and third-party integrations**. In hexagonal architecture, infrastructure is **the thinnest possible wrapper around an outside service** (with no business logic) to make it fit our clean, abstracted, application-defined ports.

## Responsibility

Thin wrappers around external services:

- HTTP client implementations
- API endpoint calls
- Authentication clients
- LocalStorage/SessionStorage access
- Third-party library integrations

## ⚠️ Critical Rules

### ✅ DO

- Implement ports defined in `application/ports/`
- Use shared endpoint definitions (NEVER hardcode paths). Take the HTTP client from `http/client.ts` (see the comment on `HttpClient`) and follow `vocabulary/vocabularyInfrastructure.ts`.
- Keep implementations minimal - just enough to match the port interface

### ❌ DON'T

- **NO business logic** (if you need logic, it belongs in application layer)
- **NO hardcoded API paths** (use shared endpoint definitions)
- **NO React components or rendering**
- **NO classes or OOP**
- **NO React hooks**, except in the files that wrap a browser API or an SDK that needs React (today `audio/audioInfrastructure.ts` and `auth/authInfrastructure.ts`). Everything else is a plain factory.

## Dependency rules

The import table is in [`application/BOUNDARIES.md`](../application/BOUNDARIES.md#allowed-imports). For infrastructure:

- ✅ External dependencies (HTTP clients, auth libraries, and so on)
- ✅ Application ports (to implement them)
- ✅ Domain types, schemas and pure functions (to map and validate external data), and `@config`
- ✅ Shared endpoint definitions
- ❌ Anything else in `application/`, `interface/` and `composition/`. Two files break this today and are on the backlog.
- Adapters in `application/adapters/` are the only application code that imports infrastructure.

## Deprecated code

The vocabulary port's subcategory page, subcategory count, create, delete and related-records functions, and all of `vocabulary/subcategoryInfrastructure.ts`, are used only by the unrouted vocabulary editor. The full list is in [`documentation/deprecated/vocabulary-editor.md`](../../../documentation/deprecated/vocabulary-editor.md).
