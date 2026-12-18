# Hexagon Boundaries

The rules that hold across all of `src/hexagon/`. Each layer has its own `BOUNDARIES.md` for the rules inside it, and the reasons are in the `DECISIONS.md` files. The import rules are enforced by `pnpm lint`.

## Layers

| Layer          | Folder            | Holds                                                           |
| -------------- | ----------------- | --------------------------------------------------------------- |
| Domain         | `domain/`         | Pure business logic and types                                   |
| Application    | `application/`    | Hooks: use cases, units, queries, coordinators, adapters, ports |
| Infrastructure | `infrastructure/` | Wrappers around external services                               |
| Interface      | `interface/`      | React components, pages, styles                                 |
| Composition    | `composition/`    | Providers, context, root assembly                               |
| Testing        | `testing/`        | Test utilities, factories, global mocks                         |

Dependencies point inward. Which folder may import which is one table, in [`application/BOUNDARIES.md`](./application/BOUNDARIES.md#allowed-imports). The layer files link to it and do not repeat it.

## Import rules that apply everywhere

- **Aliases only.** Import through the path aliases (`@domain/*`, `@application/*`, and so on), never through relative paths or `src/hexagon/...`. Stylesheets are the exception.
- **Legacy is one-way.** Legacy code (`src/{components,hooks,sections,types,functions}`) may import the hexagon. The hexagon must not import legacy. If the hexagon needs something from legacy, move it into the hexagon.
- **Production code does not import `testing/`.** Only test files (`*.test.ts(x)`) and mock files (`*.mock.ts(x)`) may.
- **Barrels are allowed.** An `index.ts` may re-export with `export *`.
- **v2 is the only UI.** The v1 code paths are on their way out. Do not build on them.

## `config.ts`

`src/hexagon/config.ts` is the one place that reads `VITE_*` environment values. It belongs to no layer, because it is neither business logic nor an external service. Application, infrastructure, interface and composition code may import it through `@config`. Domain may not, since domain stays pure. It imports nothing from the hexagon.

## How the lint works

The rules are in `eslint-rules/boundaries.js` and are loaded by `eslint.config.js`. The table there is the table in `application/BOUNDARIES.md`; change the two together.

Violations that existed when the lint was repaired are recorded in `eslint-suppressions.json`. That file is a backlog, not a licence:

- A new violation fails `pnpm lint`, locally and in CI. Fix it, or change the design. Do not add it to the baseline.
- When you fix a baselined violation, the lint tells you the baseline is out of date. Run `pnpm lint:prune` and commit `eslint-suppressions.json`.
- `eslint-rules/boundaries.test.ts` plants one bad import for every forbidden pair of folders and expects an error, so the lint cannot silently stop firing. It runs in `pnpm test`.
- The baseline counts violations per file and rule, so in a file that is already on it, fixing one violation and adding another nets to zero and passes. Reviewers should watch for that.
- Test and mock files follow their own import rule, not the production table: see [What test and mock files may import](./testing/BOUNDARIES.md#what-test-and-mock-files-may-import). Their existing violations are in the baseline.

The lint covers imports only. Rules such as "one use case per page" and "explicit hook return types" are checked in review.
