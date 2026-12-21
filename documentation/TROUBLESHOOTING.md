# Troubleshooting

_Problems specific to this repo. For generic React, git or Node help, use their own docs._

---

## Install and setup

### Install fails with 401 or 403 for `@learncraft-spanish/shared`

No GitHub Packages token in `~/.npmrc`. Run `doppler setup`, then `pnpm setup:npm-auth`, then install again. Cloud sessions get the token from `GH_PACKAGE_KEY`; see [`SECRETS.md`](./SECRETS.md#cloud-sessions).

### `Unsupported engine` or a pnpm version error

`engineStrict` is on, so any Node other than 24.x or pnpm other than 11.x stops the install. `.nvmrc` pins Node 24 (`nvm use`). `packageManager` in `package.json` pins pnpm; enable it with `corepack enable` instead of installing pnpm globally.

### Dependencies look wrong after an install

Run `pnpm install:ci` again. If `node_modules` is still wrong, delete only `node_modules` and re-run it. Do not delete or regenerate the root `pnpm-lock.yaml`: it is the one lockfile CI and Netlify install from. If the "Lockfile guard" check fails, its output names the problem (a local `shared` reference, a tracked local-mode file, or a second lockfile); run `pnpm install:published` and remove what it lists.

### `install:local` says `../lcs-shared` is missing

`pnpm install:local` needs `lcs-shared` cloned next to this repo (or `LCS_SHARED_PATH` set). Without it, use `pnpm install:ci`.

### Types or API shapes are not the published ones

You are probably still in local-shared mode: `.shared-local-mode` exists and `node_modules/@learncraft-spanish/shared` links to `.local-shared-staging/`. Run `pnpm install:published`, and always before opening a PR.

## Running the app

### `[env-guard] ... would be inlined into the public bundle`

A `VITE_*` key that is not on the public allowlist is set. Usually an old `.env` file (`VITE_LOCAL_DOMAIN` and `VITE_BACKEND_URL` are retired). Delete `.env`, `.env.development`, `.env.staging`, `.env.prod` and `.env.test`; env vars come from Doppler. If the key is new and safe to publish, add it to `PUBLIC_ENV_KEYS` in `vite-plugins/env-guard.js`; if it is a secret, drop the `VITE_` prefix. See [`SECRETS.md`](./SECRETS.md).

### The dev server is on the wrong port

`vite.config.ts` reads `VITE_PORT` (3000 when unset) when `VITE_ENVIRONMENT` is `development` or `staging`. Change the value in your Doppler config, or `dev_personal`. If the port is busy, Vite picks the next free one and prints it.

## Tests

### Mocks, `override*()` and test failures

See the `write-hexagon-test` skill and [TESTING_STANDARDS](./TESTING_STANDARDS.md).

### Mass SCSS / Sass failures in a sandboxed shell (`Timeout calling fetch`, closed dispatcher, Sass TDZ)

**Problem**: Vitest used to inherit Vite’s real SCSS pipeline (`sass-embedded` + `modern-compiler`). That package spawns a native Dart worker over IPC, which an agent sandbox can block or make flaky. Symptoms include `Timeout calling fetch` (often with a `.scss` path), `Tried writing to closed dispatcher`, `[sass] Cannot access 'compilation' before initialization`, and dozens of unrelated suites failing on transform — not assertion failures.

**Solution**:

1. **Unit tests:** CSS/SCSS is stubbed in Vitest via `stubCssPlugin` (`src/hexagon/testing/stubCssPlugin.ts`). Re-run `pnpm test:hexagon:ai` inside the sandbox; Sass should not run at all.
2. **Dev server / production build:** Still use real `sass-embedded`. If `pnpm start` fails the same way in a sandboxed shell, re-run it outside the sandbox.
3. If tests still show Sass errors after a pull, confirm both `vitest.config.ts` and `vitest.config-hexagon.ts` register `stubCssPlugin()` and that you are not overriding CSS handling.

### Visual gauntlet failures

See [`.gauntlet/README.md`](../.gauntlet/README.md). In short: run `pnpm gauntlet:install` once, then `gauntlet:preview` and the capture scripts outside any sandbox. If `capture-app` reports a dimension mismatch, re-run `capture-bar` first.
