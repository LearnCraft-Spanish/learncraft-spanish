# Testing Layer Boundaries

## What is This?

The testing layer contains **test utilities and setup** for testing across all layers of the hexagonal architecture. This layer provides the infrastructure for writing tests.

**⚠️ Important:** This layer is **test-only** code. It should never be imported by production code.

## Responsibility

Test utilities and infrastructure:

- Factory functions for creating test data
- Mock utility functions
- Test setup and configuration
- Test providers and wrappers

## ⚠️ Critical Rules

### ✅ DO

- Export utilities for reuse
- Import types and schemas from domain
- Keep utilities focused on test infrastructure

### ❌ DON'T

- **NO imports by production code** (testing layer is test-only)
- **NO test logic in production code** (keep tests separate)

## Dependency Rules

**Testing layer dependencies:**

- ✅ **Import types and schemas from domain**
  - This section is for global test setup and utilities
  - Leave implementation-specific test setup to the colocated files
- ✅ **Can be imported to ALL layers** (domain, application, infrastructure, interface, composition)
  - Needed to set up colocated mocks and tests
- ✅ **Can be imported by colocated test and mock files** (`someItem.test.ts`, `someItem.mock.tsx`, etc)
- ❌ **Cannot be imported by production code** (`someItem.ts`). Lint enforces this: only `*.test.ts(x)`, `*.mock.ts(x)` and `testing/` itself may import `@testing/*`.

## What test and mock files may import

Applies to `*.test.ts(x)` and `*.mock.ts(x)` files, and is enforced by `pnpm lint` (`eslint-rules/boundaries.js`). A test or mock file may import:

- ✅ **Its subject**: the module under test. The lint cannot tell which module that is, so it allows any real module of the test's own layer (for a use case, its own use-case folder).
- ✅ **Any layer's `*.mock` files**, and `@testing`.
- ✅ **Domain, `@config` and ports**, to build test data and implement port contracts.
- ✅ **`import type` of any layer** (not infrastructure). Types erase at build time.
- ❌ **Real modules of other layers**, as values. Mock them with the `*.mock` file and `override*()` instead.
- ❌ **Infrastructure**, in any form, except in infrastructure's own tests and mocks.

The lint checks static `import` statements only. It does not see `export ... from`, dynamic `import()` or `vi.mock('path')`; reviewers check those. "Own layer" means the same lint element, so a test in a data adapter cannot import a non-data adapter as a value.

Existing violations are in the baseline (`eslint-suppressions.json`); new ones fail the lint. `no-untyped-mocks` (`vi.fn<T>()` needs a type argument) covers mock files only (`*.mock.ts`, `*.mock.tsx`, `*mock.ts`), not test files.

## Testing Requirements

For detailed testing practices, patterns, and examples, see `documentation/TESTING_STANDARDS.md` as well as the readme found here.
