# Interface Layer Boundaries

## What is This?

The interface layer contains **all React UI components and rendering logic**. This is the outermost user-facing layer that renders the application state and handles user interactions.

## Responsibility

React UI components and rendering:

- React components (presentational and container)
- Pages that compose components
- Route definitions and navigation
- UI-specific hooks (modals, popups, theme - strictly visual/UI)
- Event handlers that call application layer hooks
- Styling (SCSS files)
- Accessibility concerns
- User interaction handling

## Structure

```
interface/
├── components/  - Reusable UI components
├── pages/       - Route-level page components
├── hooks/       - UI-specific hooks (visual only, no business logic)
├── functions/   - Pure UI helpers (no React state)
├── navigation/  - Mobile navigation helpers (`studentMobileStack.ts`)
└── styles/      - Shared stylesheets (tokens, cascade-layer docs)
```

## ⚠️ Critical Rules

### ✅ DO

- Use React components for rendering
- Pages call exactly one use case hook. Components may use units and coordinators. If a component needs more than that, move the composition into a use case.
- **Only destructure** the hook result (no business logic, no transformations)
- **Reference explicit return types for application hooks** - Application-defined interfaces, never use inferred types or `typeof`
- Pass values directly to child components (no logical combination with props)
- Handle UI events and call application hooks
- Use composition layer providers via React context
- Write **new** student styles as colocated `*.module.scss` (CSS Modules)
- Use design tokens from `interface/styles/tokens.css` (`var(--lcs-*)`)

### ❌ DON'T

- **NO queries or adapters** called directly from a component or page (use a use case, unit or coordinator)
- **NO business logic, transformations, or orchestration** (application layer handles this)
- **NO new global class names** in un-hashed `.scss` / `.css` files
- **NO new unlayered author CSS** (the PostCSS plugin assigns layers; do not add side-effect stylesheets that bypass `src/`)
- **NO new `!important`**

## Styling

All existing global CSS/SCSS is assigned to `@layer legacy` at build time. New CSS Modules under `components/general/` go to `@layer primitives`; other Modules go to `@layer features`. See `interface/styles/README.md`.

Layer order (first loses, last wins): `@layer legacy, tokens, primitives, features;`

## Dependency rules

The import table is in [`application/BOUNDARIES.md`](../application/BOUNDARIES.md#allowed-imports). For interface:

- ✅ Use cases, units and coordinators from `application/`. Pages call exactly one use case.
- ✅ `domain/` types and schemas, React and React Router, and `composition/` through React context.
- ✅ Shared prop and return types from `application/useCases/types.ts`, plus ports, utils and types from `application/`, and `@config`.
- ❌ Queries and adapters, directly. The coaching screens that do this today are on the backlog.
- ❌ `infrastructure/`.
- ❌ Legacy code (`src/{components,hooks,sections,types,functions}`). The existing imports are on the backlog.
- Nothing in `domain/` or `application/` imports interface. Types that both need move inward into application.

`interface/hooks/` holds UI-only hooks. `useModal` and `useContextualMenu` are moving to `composition/context/`.
