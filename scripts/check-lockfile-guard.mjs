#!/usr/bin/env node
// CI guard: keeps local-package setups and stray lockfiles out of staging/main.
// Usage: node scripts/check-lockfile-guard.mjs [repoRoot]   (default: current directory)
// Fails (exit 1) when:
//   1. @learncraft-spanish/shared in package.json, pnpm-workspace.yaml or pnpm-lock.yaml
//      is anything but a published registry version (link:, file:, workspace:, a path, ...);
//   2. .shared-local-mode, .local-shared-staging/ or any lockfiles/ folder is tracked by git;
//   3. any pnpm-lock.yaml exists besides the root one (node_modules excluded; .gauntlet/ allowed).
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import process from 'node:process';

const root = resolve(process.argv[2] ?? process.cwd());
const SHARED = '@learncraft-spanish/shared';
const PUBLISHED = /^[~^=]?\d+\.\d+\.\d+(?:-[0-9A-Z.-]+)?(?:\+[0-9A-Z.-]+)?$/i;
const problems = [];

const isPublished = (value) => PUBLISHED.test(String(value).trim());
const read = (file) => readFileSync(join(root, file), 'utf8');

// 1a. package.json: dependency blocks, plus any override-style map (overrides, resolutions,
// pnpm.overrides) where a key merely mentions the package (selectors like "foo>@learncraft-spanish/shared")
if (existsSync(join(root, 'package.json'))) {
  const pkg = JSON.parse(read('package.json'));
  const maps = {
    dependencies: pkg.dependencies,
    devDependencies: pkg.devDependencies,
    optionalDependencies: pkg.optionalDependencies,
    peerDependencies: pkg.peerDependencies,
    overrides: pkg.overrides,
    resolutions: pkg.resolutions,
    'pnpm.overrides': pkg.pnpm?.overrides,
  };
  for (const [where, map] of Object.entries(maps)) {
    for (const [key, value] of Object.entries(map ?? {})) {
      if (key.includes(SHARED) && !isPublished(value)) {
        problems.push(
          `package.json ${where}: ${key} is "${JSON.stringify(value)}", not a published version`,
        );
      }
    }
  }
}

// 1b. pnpm-workspace.yaml (line-based, so flow style and selector keys are caught too):
// any line naming the package or the sibling checkout must not carry a non-published spec.
if (existsSync(join(root, 'pnpm-workspace.yaml'))) {
  read('pnpm-workspace.yaml')
    .split('\n')
    .forEach((line, i) => {
      const code = line.replace(/#.*$/, '');
      if (/lcs-shared/.test(code)) {
        problems.push(
          `pnpm-workspace.yaml:${i + 1}: references lcs-shared: ${code.trim()}`,
        );
      } else if (
        code.includes(SHARED) &&
        /link:|file:|workspace:|directory:|\.\.?\/|git|https?:/.test(code)
      ) {
        problems.push(
          `pnpm-workspace.yaml:${i + 1}: ${SHARED} is not a published version: ${code.trim()}`,
        );
      }
    });
}

// 1c. root pnpm-lock.yaml: every specifier/version for the package, and any link:/file: resolution
const lockPath = join(root, 'pnpm-lock.yaml');
if (existsSync(lockPath)) {
  const lines = read('pnpm-lock.yaml').split('\n');
  lines.forEach((line, i) => {
    if (!line.includes(SHARED)) return;
    if (/link:|file:|workspace:/.test(line)) {
      problems.push(
        `pnpm-lock.yaml:${i + 1}: ${SHARED} uses a local reference: ${line.trim()}`,
      );
    }
    // importer entry: next two lines hold specifier and version
    if (/^\s+'?@learncraft-spanish\/shared'?:\s*$/.test(line)) {
      for (const next of lines.slice(i + 1, i + 3)) {
        const m = next.match(/^\s+(specifier|version):\s*(\S+)/);
        if (m && !isPublished(m[2])) {
          problems.push(
            `pnpm-lock.yaml:${i + 2}: ${SHARED} ${m[1]} is "${m[2]}", not a published version`,
          );
        }
      }
    }
  });
} else {
  problems.push('pnpm-lock.yaml is missing at the repo root');
}

// 2. tracked local-mode artifacts
let tracked = [];
try {
  tracked = execFileSync('git', ['ls-files'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 1 << 28,
  })
    .split('\n')
    .filter(Boolean);
} catch {
  problems.push(
    'could not run `git ls-files`; the guard must run inside the git checkout',
  );
}
for (const f of tracked) {
  if (
    f === '.shared-local-mode' ||
    f.startsWith('.local-shared-staging/') ||
    f.startsWith('lockfiles/')
  ) {
    problems.push(`tracked file must not be committed: ${f}`);
  }
}

// 3. no other pnpm-lock.yaml anywhere (node_modules and .git excluded).
// .gauntlet/ is a separate Playwright screenshot harness with its own package.json; it never installs
// the app or @learncraft-spanish/shared, so its lockfile is allowed.
const ALLOWED_EXTRA = new Set(['.gauntlet/pnpm-lock.yaml']);
function walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (
      entry.name === 'pnpm-lock.yaml' &&
      full !== lockPath &&
      !ALLOWED_EXTRA.has(relative(root, full))
    ) {
      problems.push(`extra lockfile: ${relative(root, full)}`);
    }
  }
}
walk(root);

if (problems.length > 0) {
  console.error('Lockfile guard failed:');
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}
process.stdout.write(
  'Lockfile guard passed: one root lockfile, published @learncraft-spanish/shared, no local-mode files tracked.\n',
);
