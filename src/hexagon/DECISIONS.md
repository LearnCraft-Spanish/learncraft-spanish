# Decisions: Hexagonal Architecture

## Why Hexagonal Architecture

**Context**: The codebase started as a standard React app with components, hooks, and API calls intermixed. As it grew, changes became risky — modifying one hook could break unrelated features, testing required mocking half the app, and business logic was scattered across UI components.

**Decision**: Adopt hexagonal architecture (ports and adapters) with six layers: Domain, Application, Infrastructure, Interface, Composition, Testing.

**Consequences**: Strict layer separation adds indirection (adapters, ports, use cases) that wouldn't exist in a simpler app. The tradeoff is that we own the abstractions: every module is independently testable, modularity is better supported, decisions are easier to reason about, and changes to external services (APIs, auth) don't ripple into business logic. This aligns with Doctrine principles 0 (explicit dependency direction) and 1 (explicit boundaries).

## Why Functions and Hooks Only — No Classes

**Context**: Hexagonal architecture literature typically uses classes and dependency injection via constructors and containers. Classes encourage inheritance hierarchies, implicit state through `this`, and "spooky action at a distance" where a method call on one object silently mutates another. React's idiom is functions, hooks, and composition.

**Decision**: Use functions and hooks exclusively. No classes, no OOP. Composition over inheritance — small, focused hooks composed together rather than class hierarchies. Dependency inversion is achieved through explicit adapter hooks rather than constructor injection or DI containers.

**Consequences**: Dependencies are visible at the call site, not hidden in a constructor or base class. Behavior is composed from small pieces rather than inherited from deep hierarchies. The architecture is idiomatic React — developers don't need to learn DI containers. The cost is that two dependency-rule exceptions exist (adapters importing infrastructure, coordinators importing composition context) because hook-based dependency resolution doesn't map perfectly to classical hex architecture. These exceptions are documented in `application/BOUNDARIES.md` and the respective `DECISIONS.md` files.

## Why Incremental Migration Rather Than Rewrite

**Context**: A large amount of legacy code exists outside `src/hexagon/`. A full rewrite would halt feature development for months.

**Decision**: Migrate incrementally. New features go in `src/hexagon/`. Legacy code is migrated when touched for bug fixes or when it blocks hexagon development. Legacy code is never extended.

**Consequences**: Two code worlds coexist. Developers must understand both and know which patterns apply where. The migration boundary is managed by the rule: new code always goes in `src/hexagon/`, and legacy code is not extended. Legacy may import the hexagon; the hexagon must not import legacy (see the import-rules decision below).

## Why the import rules are a ratchet, and what they say

Decided 2026-12-16, recorded 2026-12-18 (decided by Blake in LearnCraft-Spanish/learncraft-spanish#476; evidence in #446).

**Context**: The boundary lint never fired. Its element patterns were folder-mode with file globs, so no file matched an element, and CI passed while the code broke the documented rules (50 violations once repaired). The BOUNDARIES files also contradicted each other and the code: units and coordinators, ports, infrastructure and hooks, and the single `application` element hid every rule inside the layer.

**Decision**:

- **Ratchet.** Write the target rules, enforce them in lint, record existing violations as a baseline (`eslint-suppressions.json`), and fail CI on any new one. Existing violations are fixed in separate tickets.
- **Application imports.** One table, in `application/BOUNDARIES.md`. Every folder may also import `domain/` and its own folder. Use cases import units, coordinators, queries, adapters and files in their own use-case folder, never another use case. Units import units, queries, coordinators and the non-data adapters (auth, localStorage, cookie, audio, errorReporting); data adapters go through queries, and units never import use cases. Queries import adapters and coordinators, never units or use cases. Coordinators import queries, adapters and `composition/context/`, never units, use cases or interface. Adapters import ports and infrastructure. Ports import domain and `@learncraft-spanish/shared` only.
- **Interface.** Pages call exactly one use case. Components may use units and coordinators, never queries or adapters. The coaching screens that call queries and adapters go on the backlog.
- **Coordinators and composition.** `useModal` and `useContextualMenu` move from `interface/hooks/` to `composition/context/`, so the existing coordinator exception covers them. `MainProvider.tsx` follows the same rule.
- **Application never imports interface.** Shared prop and return types move inward into application, following `EditableTableUseCaseProps` in `application/useCases/types.ts`.
- **Infrastructure.** Plain factories, except hooks that wrap browser APIs or SDKs that need React. `audioInfrastructure.ts` and `authInfrastructure.ts` stay where they are.
- **Barrels are allowed.** The `export *` rule is dropped.
- **Orphan folders.** `application/implementations/` merges into `units/`. `application/utils/` and `application/types/` stay as documented helper folders. `src/hexagon/config.ts` is the single reader of environment values and belongs to no layer. The file moves are backlog; the docs and lint describe the target.
- **Legacy is one-way.** Legacy may import the hexagon; the hexagon must not import legacy (`src/{components,hooks,sections,types,functions}`). Lint enforces it.
- **v2 is the only UI.** Deleting the v1 paths is a separate ticket; the docs describe the v2-only target.
- **Owner files.** `CODEOWNERS` makes Blake the reviewer for every `BOUNDARIES.md`, `DECISIONS.md`, `documentation/adr/**` and `src/hexagon/testing/setupTests.ts`. Agents may draft edits that carry out these decisions, and Blake approves them in the PR.

**Consequences**: The lint now fails on a new violation, and a regression test (`eslint-rules/boundaries.test.ts`) keeps it from going quiet again. Fixing a baselined violation means pruning the baseline in the same PR (`pnpm lint:prune`). Test files are linted by the same rules for now; what they may import is decided with the testing docs.

## Why the domain is anemic for now

**Context**: Most business logic lives in the application layer, in hooks, while the domain layer holds mostly pure transformation functions and types. That is an anemic domain model. In a React app it is a reasonable starting point: hooks are where behavior naturally lives, many rules are tied to UI interactions and React state, and it ships features faster.

**Decision**: Accept it for now, and move logic into the domain only when a rule earns it. Move a rule to `domain/` when it is used in three or more places, has complex conditional logic, represents a core business concept, or is pure. Do the move one rule at a time, never as a big-bang rewrite. Until then, keep related logic together (a `units/` folder), document business rules in comments (for example the "cumulative" versus "range" distinction), write tests that capture the business meaning, and give use cases explicit return types.

**Consequences**: Rules are scattered across use cases and units, so "what are the rules for X?" is hard to answer. Duplication can grow with complexity, and testing one rule may need a full orchestration setup. As the app grows, enrich the domain step by step: functions that encapsulate the rules of entities with rich behavior (quiz, vocabulary, flashcard), and value objects such as a quiz config or lesson range that enforce their own invariants. Revisit this entry when a rule is found in several use cases.
