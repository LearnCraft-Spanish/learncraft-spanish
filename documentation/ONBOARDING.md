# Developer Onboarding

_Setup, then the guided path through everything you need to know._

---

## 1. Setup

### Prerequisites

- **Node.js** 24.x (`nvm use` reads `.nvmrc`)
- **pnpm** 11.x, taken from `packageManager` in `package.json`: run `corepack enable`. `engineStrict` is on, so other Node or pnpm versions fail the install.
- **Git**
- **Doppler CLI** (`brew install dopplerhq/cli/doppler`) and access to the LearnCraft Doppler workspace

### Clone, Install, Run

```bash
git clone <repository-url>
cd learncraft-spanish
doppler login
doppler setup              # learncraft-spanish / dev, from .doppler.yaml
pnpm setup:npm-auth        # GitHub Packages token into ~/.npmrc
pnpm install:ci            # default, from the root pnpm-lock.yaml; install:local needs ../lcs-shared (see SCRIPTS.md)
pnpm start                 # port comes from VITE_PORT
pnpm test:hexagon:ai       # verify tests pass (test:hexagon watches)
pnpm validate:ai           # lint + styles + format + typecheck; run before pushing
```

`pnpm validate` also runs, but it rewrites files with `lint:fix` and `format`. Cloud sessions and machines without Doppler: see [Run without Doppler](./SECRETS.md#run-without-doppler).

Env vars come from Doppler, never `.env` files. See [`SECRETS.md`](./SECRETS.md), including the rule that only public values get a `VITE_` prefix.

If anything fails, see [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md).

---

## 2. Engineering Doctrine

Read [`ENGINEERING_DOCTRINE.md`](./ENGINEERING_DOCTRINE.md) first. Everything else derives from it.

Its core principles (numbered 0-8):

0. **Explicit dependency direction** — No circular authority.
1. **Explicit boundaries and interfaces** — Modules crossed only through declared interfaces.
2. **Composition over inheritance** — No action at a distance.
3. **Testability** — If it can't be tested in isolation, it isn't owned.
4. **Maintainability** — The cost of understanding and modifying behavior must remain low.
5. **Extensibility** — New features don't destabilize what exists.
6. **Portability = Ownership** — External dependencies confined to the edges.
7. **Never bypass the system** — Enrich or divide it instead.
8. **Sustainability** — Emerges when everything above remains intact.

These are structural, not stylistic. They drive every architectural and process decision below.

---

## 3. Architecture

Read [`src/hexagon/ARCHITECTURE.md`](../src/hexagon/ARCHITECTURE.md). This is the implementation of the doctrine.

The codebase uses **hexagonal architecture** (ports and adapters). Six layers, each with a single responsibility:

| Layer              | Responsibility                    | Dependencies        |
| ------------------ | --------------------------------- | ------------------- |
| **Domain**         | Pure business logic               | None                |
| **Application**    | Use cases, queries, orchestration | Domain              |
| **Infrastructure** | External APIs, HTTP clients       | Domain, Application |
| **Interface**      | React components, pages           | Domain, Application |
| **Composition**    | App bootstrap, providers          | All layers          |
| **Testing**        | Test utilities, factories         | All layers          |

**Key rule**: Dependencies flow inward only. Interface and Infrastructure depend on Application and Domain — never the reverse.

---

## 4. Documentation Colocated with Code

Three types of markdown files live alongside the source code in `src/hexagon/`:

- **BOUNDARIES.md** — Rules. What is and isn't allowed in this directory. These are the **authoritative source of truth** for architecture rules — not the linter. Passing lint does not mean the architecture is correct.
- **README.md** — Explanation. What this directory contains and how it works.
- **DECISIONS.md** — Rationale. Why we chose this approach, what tradeoffs were accepted.

Not every directory has all three. BOUNDARIES.md files are the most common and exist at every layer and most subdirectories. DECISIONS.md files exist where non-obvious architectural choices were made.

Read the BOUNDARIES.md in each layer:

- `src/hexagon/domain/BOUNDARIES.md`
- `src/hexagon/application/BOUNDARIES.md`
- `src/hexagon/infrastructure/BOUNDARIES.md`
- `src/hexagon/interface/BOUNDARIES.md`
- Subdirectory BOUNDARIES.md files where they exist

---

## 5. Hexagon vs Legacy

```
src/hexagon/          ← The standard. All new code goes here.
src/components/       ← Legacy, being retired.
src/hooks/            ← Legacy, being retired.
src/sections/         ← Legacy, being retired.
src/types/            ← Legacy, being retired.
src/functions/        ← Legacy, being retired.
```

**Rule**: New features are built in `src/hexagon/`, and legacy code is not extended. The end goal is that everything lives in the hexagon and the legacy folders are gone; touching legacy code is a chance to move it.

---

## 6. Migration

Read [`MIGRATION_GUIDE.md`](./MIGRATION_GUIDE.md) when you need to touch legacy code.

Migration means classifying each piece of legacy code by responsibility (domain logic? API call? UI? orchestration?) and moving it to the correct hexagonal layer. The guide covers when to migrate, the step-by-step process, and a checklist.

The goal: everything eventually lives in `src/hexagon/`, following the architecture and boundaries.

---

## 7. The Domain

Read [`DOMAIN_GLOSSARY.md`](./DOMAIN_GLOSSARY.md) to understand the business language.

This app teaches Spanish. The key concepts: courses, lessons (cumulative), vocabulary, examples (sentences), quizzes (multiple types and modes), flashcards (spaced repetition), skill tags, student progress, and three user roles (Student, Coach, Admin). The glossary defines all of these precisely.

Understanding the domain is essential — code should use the same terminology the business uses.

---

## 8. Daily Development

These docs cover how to write code day-to-day:

- [`COMMON_PATTERNS.md`](./COMMON_PATTERNS.md) — Naming conventions, file organization, TypeScript patterns, React patterns, import rules
- [`DATA_FLOW.md`](./DATA_FLOW.md) — State management (TanStack Query for server state, Context for global UI, local state for components), data flow through layers, cache invalidation
- [`TESTING_STANDARDS.md`](./TESTING_STANDARDS.md) — What to test per layer, mocking rules, mock patterns, cleanup, progressive improvement
- [`SCRIPTS.md`](./SCRIPTS.md) — The scripts people and agents use, by task

---

## 9. Contributing

When you're ready to build or review:

- [`FEATURE_WORKFLOW.md`](./FEATURE_WORKFLOW.md) — How to plan and implement features (break down by layer, build inside-out, validate, submit)
- [`PR_STANDARDS.md`](./PR_STANDARDS.md) — PR checklist and submission guidelines
- [`PR_REVIEW_GUIDE.md`](./PR_REVIEW_GUIDE.md) — Step-by-step review process (architecture verification, testing, code quality)

---

## 10. Reference

- **Sites:** production is https://app.learncraftspanish.com (deployed from `main`); staging is https://staging--incomparable-twilight-7ef4a6.netlify.app/ (Netlify branch deploy of `staging`)
- [`SCRIPTS.md`](./SCRIPTS.md) — Scripts by task; `package.json` is the full list
- [`SECRETS.md`](./SECRETS.md) — Doppler configs, env vars, and how each environment gets them
- [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) — Repo-specific setup and test problems
- [`INTERNAL_PROD_CHECKLIST.md`](./INTERNAL_PROD_CHECKLIST.md) — Production release process
- [`deprecated/vocabulary-editor.md`](./deprecated/vocabulary-editor.md) — Index of the unrouted vocabulary editor code marked `DEPRECATED(vocabulary-editor)`, awaiting removal or rebuild
