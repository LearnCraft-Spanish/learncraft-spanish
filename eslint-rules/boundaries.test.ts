/**
 * Regression test for the hexagon boundary lint.
 *
 * The boundary rule once reported nothing for months because every element
 * pattern failed to match any file (see #446). This test plants one bad import
 * for every forbidden pair of element types, using the real ESLint config, and
 * expects each one to be reported. It also checks that the allowed imports in
 * the application table stay allowed.
 *
 * The planted code is linted from a string (`lintText`), so no file is written.
 * ESLint suppressions (`eslint-suppressions.json`) are applied by the CLI only,
 * so the baseline does not hide anything here.
 */
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { ESLint } from 'eslint';
import { describe, expect, it, vi } from 'vitest';
import { ALL_TYPES, ALLOWED_IMPORTS, HEXAGON_TYPES } from './boundaries.js';

// The first lint loads the whole ESLint config, which takes several seconds.
vi.setConfig({ testTimeout: 120_000 });

const ROOT = path.resolve(__dirname, '..');
const HEX = 'src/hexagon';

// ---------------------------------------------------------------------------
// Real files to import, found at run time so the test survives file moves.
// ---------------------------------------------------------------------------

function listFiles(dir: string): string[] {
  return (readdirSync(path.join(ROOT, dir), { recursive: true }) as string[])
    .map((f) => path.posix.join(dir, f.split(path.sep).join('/')))
    .filter((f) => /\.tsx?$/.test(f))
    .filter(
      (f) => !/\.(?:test|mock|spec)\.tsx?$/.test(f) && !/mock\.ts$/.test(f),
    )
    .sort();
}

function firstFile(
  dir: string,
  accept: (file: string) => boolean = () => true,
): string {
  const found = listFiles(dir).find(accept);
  if (!found) {
    throw new Error(`boundaries.test: no importable file found under ${dir}`);
  }
  return found;
}

const NON_DATA_ADAPTER =
  /\/(?:auth|localStorage|cookie|audio|errorReporting)Adapter\.tsx?$/;

/** A real file for each element type (the thing a planted import points at). */
const TARGET_FILES: Record<string, string> = {
  domain: firstFile(`${HEX}/domain`),
  config: `${HEX}/config.ts`,
  testing: firstFile(`${HEX}/testing/factories`),
  legacy: firstFile('src/components'),
  ports: firstFile(`${HEX}/application/ports`),
  adaptersNonData: firstFile(`${HEX}/application/adapters`, (f) =>
    NON_DATA_ADAPTER.test(f),
  ),
  adaptersData: firstFile(
    `${HEX}/application/adapters`,
    (f) => !NON_DATA_ADAPTER.test(f),
  ),
  coordinators: firstFile(`${HEX}/application/coordinators`),
  queries: firstFile(`${HEX}/application/queries`),
  units: firstFile(`${HEX}/application/units`),
  useCaseTypes: `${HEX}/application/useCases/types.ts`,
  useCases: firstFile(
    `${HEX}/application/useCases`,
    (f) => f.split('/').length > 5,
  ),
  useCasesRoot: firstFile(
    `${HEX}/application/useCases`,
    (f) => f.split('/').length === 5 && !f.endsWith('/types.ts'),
  ),
  utils: firstFile(`${HEX}/application/utils`),
  types: firstFile(`${HEX}/application/types`),
  infrastructure: firstFile(`${HEX}/infrastructure`),
  interface: firstFile(`${HEX}/interface/components`),
  compositionContext: firstFile(`${HEX}/composition/context`),
  composition: firstFile(`${HEX}/composition/providers`),
};

/** A real file in a second use-case folder, for the own-folder rule. */
const OTHER_USE_CASE_FILE = firstFile(
  `${HEX}/application/useCases`,
  (f) =>
    f.split('/').length > 5 &&
    f.split('/')[4] !== TARGET_FILES.useCases.split('/')[4],
);

/** Where a planted file of each element type lives (it need not exist). */
const PROBE_FILES: Record<string, string> = {
  domain: `${HEX}/domain/__boundaryProbe.ts`,
  config: `${HEX}/config.ts`,
  ports: `${HEX}/application/ports/__boundaryProbePort.ts`,
  adaptersNonData: `${HEX}/application/adapters/authProbeAdapter.ts`,
  adaptersData: `${HEX}/application/adapters/__boundaryProbeAdapter.ts`,
  coordinators: `${HEX}/application/coordinators/hooks/__boundaryProbe.ts`,
  queries: `${HEX}/application/queries/__boundaryProbe.ts`,
  units: `${HEX}/application/units/__boundaryProbe.ts`,
  useCaseTypes: `${HEX}/application/useCases/types.ts`,
  useCases: TARGET_FILES.useCases.replace(/[^/]+$/, '__boundaryProbe.ts'),
  useCasesRoot: `${HEX}/application/useCases/__boundaryProbe.ts`,
  utils: `${HEX}/application/utils/__boundaryProbe.ts`,
  types: `${HEX}/application/types/__boundaryProbe.ts`,
  infrastructure: `${HEX}/infrastructure/__boundaryProbe.ts`,
  interface: `${HEX}/interface/components/__boundaryProbe.tsx`,
  compositionContext: `${HEX}/composition/context/__boundaryProbe.ts`,
  composition: `${HEX}/composition/providers/__boundaryProbe.tsx`,
};

const ALIASES: [string, string][] = [
  [`${HEX}/domain/`, '@domain/'],
  [`${HEX}/application/`, '@application/'],
  [`${HEX}/infrastructure/`, '@infrastructure/'],
  [`${HEX}/interface/`, '@interface/'],
  [`${HEX}/composition/`, '@composition/'],
  [`${HEX}/testing/`, '@testing/'],
];

function importSpecifier(file: string): string {
  const noExt = file.replace(/\.tsx?$/, '');
  if (noExt === `${HEX}/config`) {
    return '@config';
  }
  const alias = ALIASES.find(([prefix]) => noExt.startsWith(prefix));
  return alias ? alias[1] + noExt.slice(alias[0].length) : noExt;
}

// ---------------------------------------------------------------------------
// Linting helper
// ---------------------------------------------------------------------------

const eslint = new ESLint({ cwd: ROOT });

interface Planted {
  line: number;
  specifier: string;
  to: string;
}

async function lintPlanted(
  filePath: string,
  targets: { to: string; file: string }[],
): Promise<{ planted: Planted[]; errorLines: Map<number, string[]> }> {
  const planted = targets.map(({ to, file }, i) => ({
    line: i + 1,
    specifier: importSpecifier(file),
    to,
  }));
  const code = `${planted
    .map((p) => `import {} from '${p.specifier}'; // ${p.to}`)
    .join('\n')}\n`;
  const [result] = await eslint.lintText(code, {
    filePath: path.join(ROOT, filePath),
  });
  const errorLines = new Map<number, string[]>();
  for (const m of result.messages) {
    if (
      m.severity === 2 &&
      (m.ruleId === 'boundaries/element-types' ||
        m.ruleId === 'ts/no-restricted-imports')
    ) {
      errorLines.set(m.line, [...(errorLines.get(m.line) ?? []), m.ruleId]);
    }
  }
  return { planted, errorLines };
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

const fromTypes = HEXAGON_TYPES.filter((t) => t !== 'testing');

function ownTypeAllowed(from: string, to: string): boolean {
  // A type may import its own kind. Use cases are the exception: they may
  // import only their own folder, so useCases -> useCases is planted across
  // folders. Single-file use cases in `useCases/` count as one group.
  return from === to && from !== 'useCases';
}

describe('hexagon boundary lint', () => {
  it('has a real target file for every element type', () => {
    for (const type of ALL_TYPES) {
      expect(TARGET_FILES[type], type).toBeTruthy();
    }
  });

  describe.each(fromTypes)('imports from %s', (from) => {
    const forbidden = ALL_TYPES.filter(
      (to) =>
        to !== 'testing' &&
        !(ALLOWED_IMPORTS as Record<string, string[]>)[from]?.includes(to) &&
        !ownTypeAllowed(from, to),
    );

    it(`reports every forbidden import (${forbidden.length} planted)`, async () => {
      const { planted, errorLines } = await lintPlanted(
        PROBE_FILES[from],
        forbidden.map((to) => ({
          to,
          file:
            from === 'useCases' && to === 'useCases'
              ? OTHER_USE_CASE_FILE
              : TARGET_FILES[to],
        })),
      );
      const missed = planted.filter((p) => !errorLines.has(p.line));
      expect(
        missed.map((p) => `${from} -> ${p.to} (${p.specifier})`),
        'planted imports that lint did not report',
      ).toEqual([]);
    });

    it('does not report the allowed imports', async () => {
      const allowed = ALL_TYPES.filter(
        (to) => !forbidden.includes(to) && to !== 'testing' && to !== 'legacy',
      );
      const { planted, errorLines } = await lintPlanted(
        PROBE_FILES[from],
        allowed.map((to) => ({ to, file: TARGET_FILES[to] })),
      );
      const wrong = planted
        .filter((p) => errorLines.has(p.line))
        .map((p) => `${from} -> ${p.to}`);
      expect(wrong, 'allowed imports that lint reported').toEqual([]);
    });
  });

  // Pairs written out by hand from the decisions in #476, independent of the
  // ALLOWED_IMPORTS data above, so a mistake in that table cannot pass here.
  describe('decided pairs', () => {
    const MUST_FAIL: [string, string][] = [
      ['units', 'adaptersData'],
      ['units', 'useCases'],
      ['units', 'interface'],
      ['queries', 'units'],
      ['queries', 'useCases'],
      ['coordinators', 'units'],
      ['coordinators', 'useCases'],
      ['coordinators', 'interface'],
      ['coordinators', 'composition'],
      ['adaptersData', 'queries'],
      ['adaptersData', 'units'],
      ['adaptersData', 'coordinators'],
      ['adaptersData', 'useCases'],
      ['ports', 'infrastructure'],
      ['ports', 'queries'],
      ['interface', 'queries'],
      ['interface', 'adaptersData'],
      ['interface', 'adaptersNonData'],
      ['interface', 'infrastructure'],
      ['useCases', 'interface'],
      ['units', 'interface'],
      ['queries', 'interface'],
      ['domain', 'units'],
      ['composition', 'units'],
      ['composition', 'useCases'],
      ['composition', 'queries'],
      ['composition', 'adaptersData'],
      ['composition', 'infrastructure'],
    ];
    const MUST_PASS: [string, string][] = [
      ['units', 'adaptersNonData'],
      ['units', 'units'],
      ['units', 'queries'],
      ['units', 'coordinators'],
      ['useCases', 'units'],
      ['useCases', 'adaptersData'],
      ['queries', 'adaptersData'],
      ['coordinators', 'queries'],
      ['coordinators', 'compositionContext'],
      ['adaptersData', 'infrastructure'],
      ['adaptersData', 'ports'],
      ['ports', 'domain'],
      ['interface', 'units'],
      ['interface', 'coordinators'],
      ['interface', 'useCasesRoot'],
      ['composition', 'coordinators'],
      ['composition', 'interface'],
    ];

    it.each(MUST_FAIL)('%s must not import %s', async (from, to) => {
      const { errorLines } = await lintPlanted(PROBE_FILES[from], [
        { to, file: TARGET_FILES[to] },
      ]);
      expect(errorLines.size).toBe(1);
    });

    it.each(MUST_PASS)('%s may import %s', async (from, to) => {
      const { errorLines } = await lintPlanted(PROBE_FILES[from], [
        { to, file: TARGET_FILES[to] },
      ]);
      expect(errorLines.size).toBe(0);
    });
  });

  describe('use cases', () => {
    it('may import files in their own use-case folder', async () => {
      const sibling = TARGET_FILES.useCases;
      const { errorLines } = await lintPlanted(
        sibling.replace(/[^/]+$/, '__boundaryProbe.ts'),
        [{ to: 'useCases', file: sibling }],
      );
      expect(errorLines.size).toBe(0);
    });

    it('must not import another use-case folder', async () => {
      const { errorLines } = await lintPlanted(PROBE_FILES.useCases, [
        { to: 'useCases', file: OTHER_USE_CASE_FILE },
      ]);
      expect(errorLines.size).toBe(1);
    });

    it('must not import a single-file use case, and vice versa', async () => {
      const a = await lintPlanted(PROBE_FILES.useCases, [
        { to: 'useCasesRoot', file: TARGET_FILES.useCasesRoot },
      ]);
      const b = await lintPlanted(PROBE_FILES.useCasesRoot, [
        { to: 'useCases', file: TARGET_FILES.useCases },
      ]);
      expect(a.errorLines.size).toBe(1);
      expect(b.errorLines.size).toBe(1);
    });
  });

  describe('legacy is one-way', () => {
    it.each(fromTypes)('%s must not import legacy code', async (from) => {
      const { errorLines } = await lintPlanted(PROBE_FILES[from], [
        { to: 'legacy', file: TARGET_FILES.legacy },
      ]);
      expect(errorLines.size).toBe(1);
    });
  });

  describe('testing layer', () => {
    it('is not importable from production code', async () => {
      const { errorLines } = await lintPlanted(PROBE_FILES.units, [
        { to: 'testing', file: TARGET_FILES.testing },
      ]);
      expect(errorLines.get(1)).toContain('ts/no-restricted-imports');
    });

    it.each(['x.test.ts', 'x.mock.ts', 'xmock.ts'])(
      'is importable from %s',
      async (name) => {
        const { errorLines } = await lintPlanted(
          `${HEX}/application/units/${name}`,
          [{ to: 'testing', file: TARGET_FILES.testing }],
        );
        expect(errorLines.size).toBe(0);
      },
    );
  });

  it('still bans relative imports in the hexagon', async () => {
    const [result] = await eslint.lintText("import {} from './sibling';\n", {
      filePath: path.join(ROOT, PROBE_FILES.units),
    });
    expect(
      result.messages.some(
        (m) => m.ruleId === 'ts/no-restricted-imports' && m.severity === 2,
      ),
    ).toBe(true);
  });
});
