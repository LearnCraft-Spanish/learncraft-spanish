# Scripts

_The scripts people and agents use, grouped by task. [`package.json`](../package.json) is the full list._

---

## Set up

| Script                   | What it does                                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `pnpm setup:npm-auth`    | Writes the GitHub Packages token from Doppler into `~/.npmrc`. Run it after `doppler setup`.                       |
| `pnpm install:ci`        | **Default install.** `pnpm install --frozen-lockfile` from the root lockfile, with the published `shared`.         |
| `pnpm install:local`     | `install:ci`, then builds the sibling `../lcs-shared` (or `$LCS_SHARED_PATH`) and links its `dist/` over `shared`. |
| `pnpm install:published` | Undoes `install:local`: removes `.shared-local-mode` and reinstalls the published `shared`.                        |

`install:local` fails without a `../lcs-shared` checkout. Run `pnpm install:published` before you open a PR, or the PR is checked against your local `shared`.

There is one lockfile, the root `pnpm-lock.yaml`. CI, cloud sessions, Netlify and every `install:*` script read it, and none of them write it. `pnpm update-shared <version>` takes an exact version (never `@latest`) and updates it; `pnpm install:ci:regenerate` re-resolves every dependency from scratch. Leave both to a dependency-update PR. `pnpm check:lockfile` runs the CI guard (job "Lockfile guard"): it fails if `package.json` or the lockfile points `shared` at anything but a published version, if `.shared-local-mode`, `.local-shared-staging/` or a `lockfiles/` folder is tracked, or if a second `pnpm-lock.yaml` exists.

## Run and build

| Script         | What it does                                                                                                                                    |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm start`   | `doppler run -- vite`. Needs the Doppler CLI. The port is `VITE_PORT` (3000 when unset, in the development and staging environments).           |
| `pnpm build`   | `vite build` into `build/`. It does not typecheck; run `pnpm typecheck`. The env guard fails the build if a build secret ends up in the bundle. |
| `pnpm preview` | Serves `build/` locally (port 4173 by default).                                                                                                 |

## Check your work

| Script                      | What it does                                                                                                                               |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm validate:ai`          | **Run before pushing.** Lint (quiet), stylelint, `prettier --write`, `tsc --noEmit`. It reformats files.                                   |
| `pnpm validate`             | `lint:fix`, `format` and `typecheck`. It rewrites files, so run it before you stage.                                                       |
| `pnpm lint` / `lint:styles` | ESLint (including the architecture rules) and stylelint, read-only. `pnpm lint:prune` drops fixed entries from `eslint-suppressions.json`. |
| `pnpm format:check`         | Prettier, read-only. This is what CI runs.                                                                                                 |
| `pnpm typecheck`            | `tsc --noEmit`.                                                                                                                            |

## Test

| Script                 | What it does                                                            |
| ---------------------- | ----------------------------------------------------------------------- |
| `pnpm test:hexagon:ai` | Hexagon tests, one run, dot reporter. Use this in agents and scripts.   |
| `pnpm test:hexagon`    | Hexagon tests in watch mode, with coverage.                             |
| `pnpm test`            | The whole suite, once, with coverage (CI runs this and `test:hexagon`). |
| `pnpm mutate:hexagon`  | Stryker mutation testing. Slow and CPU-heavy; run it only on purpose.   |

How to write tests: the `write-hexagon-test` skill and [TESTING_STANDARDS](./TESTING_STANDARDS.md).

## Visual checks

`pnpm gauntlet:install`, then `gauntlet:preview`, `gauntlet:capture-bar`, `gauntlet:capture-app` and `gauntlet:stop` drive the Auth0-free screenshot harness. See [`.gauntlet/README.md`](../.gauntlet/README.md).

## Metrics

`pnpm deployment-frequency` and `pnpm lead-time` run `METRICS/deployment_frequency.js` and `METRICS/commit_to_production_time.js`. They read `git log`, so they need a full clone with `origin/main` fetched. They count PRs merged to `main` and take `-- --days=<n>` (default 30) and `-- --branch=<name>`. A separate metrics repo runs them in this checkout, so keep them.

## Branches

PRs go to `staging`; releases go to `main`. CI also still triggers on `development`, which is kept "just in case" and is not in use. Agents never target it.
