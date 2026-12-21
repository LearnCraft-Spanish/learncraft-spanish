# Composition Layer Boundaries

## What is This?

The composition layer handles **static application bootstrap** - wiring together providers, contexts, and the root render. This is where the application is assembled from all the pieces.

## Responsibility

Static application bootstrap and wiring:

- Combining React providers
- Configuring global contexts (Audio, Modal, Contextual menu)
- Holding UI and I/O state inside a provider (`useState`, `useEffect`, conditionals), as `ModalProvider`, `ContextualMenuProvider` and `AudioProvider` do. A provider owns the state its context shares and nothing about the business.
- **Defining provider-accessing hooks** in `composition/context/` (context access only, no business logic). Coordinators import them. Today `useModal` and `useContextualMenu` are in `interface/hooks/`, and they are moving here.
- Instantiating root render
- **NO business logic** - providers hold UI and I/O state only, and the context hooks only read context

See DECISIONS.md for why provider-accessing hooks exist and how they relate to coordinators.

## Structure

```
composition/
├── providers/  - React provider components
│   ├── Providers.tsx              - Main provider composition
│   ├── AudioProvider.tsx          - Audio engine provider
│   ├── ContextualMenuProvider.tsx - Contextual menu state
│   └── ModalProvider.tsx          - Modal state
└── context/   - Context definitions (provider-accessing hooks move here)
    ├── AudioContext.tsx           - AudioEngine type and AudioContext
    ├── ContextualMenuContext.tsx
    └── ModalContext.tsx
```

## ⚠️ Critical Rules

### ✅ DO

- Compose providers in `Providers.tsx`
- Define provider-accessing hooks (simple context access, no business logic)
- Use explicit return types for all hooks
- Export root component(s)

### ❌ DON'T

- **NO business logic** (application layer/coordinators handle that)
- **NO business logic in provider-accessing hooks** (context access only)
- **NO business logic in providers** (state that serves the UI or I/O is fine; rules go to the application layer)

## Provider-Accessing Hook Rules

**Allowed:**

- ✅ Access React context using `use()` or `useContext()`
- ✅ Check if context exists (null check)
- ✅ Throw error if context is missing
- ✅ Return context value directly (no transformations)

**Forbidden:**

- ❌ NO calculations, transformations, or business logic
- ❌ NO useMemo, useEffect, or other hooks
- ❌ NO conditional logic beyond null check
- ❌ NO side effects

## Dependency Rules

**Composition depends on:**

- ✅ `interface/` - To compose pages and components
- ✅ React and routing libraries
- ✅ Coordinator providers from `application/coordinators/` (for example `MainProvider`), and nothing else from `application/`
- ✅ `domain/` and `@config`
- ❌ `infrastructure/`, queries, adapters and legacy code (lint enforces this)

**Composition is used by:**

- ✅ `application/coordinators/` - Coordinators import the hooks in `composition/context/` only (the documented exception; see `application/coordinators/DECISIONS.md`). Providers and other composition code are off limits to application. The import table is in [`application/BOUNDARIES.md`](../application/BOUNDARIES.md#allowed-imports).
- ✅ Root entry point - App bootstrap
