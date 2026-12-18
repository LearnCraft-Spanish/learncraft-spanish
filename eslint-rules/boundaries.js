/**
 * Hexagon import boundaries for `eslint-plugin-boundaries`.
 *
 * The rules come from the decisions recorded in `src/hexagon/DECISIONS.md`
 * ("Why the import rules are a ratchet") and are explained in the
 * `BOUNDARIES.md` files. The allowed-imports table for the application layer
 * is in `src/hexagon/application/BOUNDARIES.md`; `ALLOWED_IMPORTS` below is the
 * same table as data. Change both together.
 *
 * Existing violations are recorded in `eslint-suppressions.json` (see
 * `src/hexagon/BOUNDARIES.md`). A new violation fails `pnpm lint`.
 *
 * Elements use `mode: 'full'`: each pattern is matched against the whole file
 * path, relative to the repo root. (With the default `folder` mode a pattern
 * ending in a file glob never matched, which is why the rule never fired
 * before.)
 */

const HEX = 'src/hexagon';
const APP = `${HEX}/application`;

/**
 * Element types, in match order (first match wins, so specific before general).
 * Patterns are micromatch globs against the full path from the repo root.
 */
export const boundaryElements = [
  { type: 'testing', mode: 'full', pattern: `${HEX}/testing/**` },
  { type: 'domain', mode: 'full', pattern: `${HEX}/domain/**` },
  { type: 'config', mode: 'full', pattern: `${HEX}/config.ts` },

  // Legacy code outside the hexagon. The hexagon must not import it.
  {
    type: 'legacy',
    mode: 'full',
    pattern: 'src/{components,hooks,sections,types,functions}/**',
  },

  { type: 'ports', mode: 'full', pattern: `${APP}/ports/**` },

  // Adapters that wrap non-data services. Units may use these directly.
  {
    type: 'adaptersNonData',
    mode: 'full',
    pattern: `${APP}/adapters/@(auth|localStorage|cookie|audio|errorReporting)Adapter*`,
  },
  { type: 'adaptersData', mode: 'full', pattern: `${APP}/adapters/**` },

  { type: 'coordinators', mode: 'full', pattern: `${APP}/coordinators/**` },
  { type: 'queries', mode: 'full', pattern: `${APP}/queries/**` },

  // `implementations/` is merged into `units/` (file moves are on the backlog),
  // so the lint already treats it as units.
  {
    type: 'units',
    mode: 'full',
    pattern: [`${APP}/units/**`, `${APP}/implementations/**`],
  },

  // Shared use-case contracts (EditableTableUseCaseProps and friends).
  { type: 'useCaseTypes', mode: 'full', pattern: `${APP}/useCases/types.ts` },
  // One element per use-case folder, so "own folder" can be expressed.
  {
    type: 'useCases',
    mode: 'full',
    pattern: `${APP}/useCases/*/**`,
    capture: ['useCase'],
  },
  // Single-file use cases directly in `useCases/` (useSettings.ts, ...).
  { type: 'useCasesRoot', mode: 'full', pattern: `${APP}/useCases/*` },

  { type: 'utils', mode: 'full', pattern: `${APP}/utils/**` },
  { type: 'types', mode: 'full', pattern: `${APP}/types/**` },

  { type: 'infrastructure', mode: 'full', pattern: `${HEX}/infrastructure/**` },
  { type: 'interface', mode: 'full', pattern: `${HEX}/interface/**` },
  {
    type: 'compositionContext',
    mode: 'full',
    pattern: `${HEX}/composition/context/**`,
  },
  { type: 'composition', mode: 'full', pattern: `${HEX}/composition/**` },
];

export const ALL_TYPES = boundaryElements.map((e) => e.type);

/** Types a hexagon file may be of (everything except legacy). */
export const HEXAGON_TYPES = ALL_TYPES.filter((t) => t !== 'legacy');

const ADAPTERS = ['adaptersData', 'adaptersNonData'];
const USE_CASES = ['useCases', 'useCasesRoot'];

/**
 * What each element type may import. Anything not listed is an error.
 * Every type may also import itself (its own folder); `useCases` is narrowed
 * to its own use-case folder below.
 *
 * `testing` is allowed everywhere here because a file's type does not tell
 * apart a test file from production code; production use of `@testing/*` is
 * banned by a separate rule (`testingImportPattern`).
 */
export const ALLOWED_IMPORTS = {
  domain: ['domain', 'testing'],
  useCaseTypes: ['domain', 'testing'],
  config: [],
  ports: ['domain', 'ports'],
  adaptersData: [
    'domain',
    'config',
    'testing',
    'ports',
    'infrastructure',
    ...ADAPTERS,
  ],
  adaptersNonData: [
    'domain',
    'config',
    'testing',
    'ports',
    'infrastructure',
    ...ADAPTERS,
  ],
  queries: [
    'domain',
    'config',
    'testing',
    'queries',
    'coordinators',
    'utils',
    'types',
    ...ADAPTERS,
  ],
  coordinators: [
    'domain',
    'config',
    'testing',
    'coordinators',
    'queries',
    'utils',
    'types',
    'compositionContext',
    ...ADAPTERS,
  ],
  units: [
    'domain',
    'config',
    'testing',
    'units',
    'queries',
    'coordinators',
    'utils',
    'types',
    'adaptersNonData',
  ],
  useCases: [
    'domain',
    'config',
    'testing',
    'useCaseTypes',
    'units',
    'coordinators',
    'queries',
    'utils',
    'types',
    ...ADAPTERS,
  ],
  utils: ['domain', 'config', 'testing', 'utils', 'types'],
  types: ['domain', 'config', 'testing', 'utils', 'types'],
  interface: [
    'domain',
    'config',
    'testing',
    'interface',
    'useCaseTypes',
    ...USE_CASES,
    'units',
    'coordinators',
    'ports',
    'utils',
    'types',
    'composition',
    'compositionContext',
  ],
  infrastructure: ['domain', 'config', 'testing', 'infrastructure', 'ports'],
  compositionContext: ['domain', 'config', 'testing', 'compositionContext'],
  composition: [
    'domain',
    'config',
    'testing',
    'composition',
    'compositionContext',
    'interface',
    'coordinators',
  ],
};
ALLOWED_IMPORTS.useCasesRoot = ALLOWED_IMPORTS.useCases;

const MESSAGES = {
  domain: 'domain must not import other layers.',
  config: 'config must not import other hexagon code.',
  ports:
    'ports may import only domain and shared types (see application/BOUNDARIES.md).',
  adaptersData:
    'adapters may import only ports, infrastructure, other adapters and domain (see application/BOUNDARIES.md).',
  adaptersNonData:
    'adapters may import only ports, infrastructure, other adapters and domain (see application/BOUNDARIES.md).',
  queries:
    'queries may import only adapters, coordinators and domain, not units or use cases (see application/BOUNDARIES.md).',
  coordinators:
    'coordinators may import only queries, adapters, composition/context and domain, not units, use cases or interface (see application/BOUNDARIES.md).',
  units:
    'units may import units, queries, coordinators, non-data adapters and domain. Data adapters go through queries; use cases and interface are off limits (see application/BOUNDARIES.md).',
  useCases:
    'a use case may import units, coordinators, queries, adapters, domain and files in its own folder, not another use case (see application/BOUNDARIES.md).',
  useCasesRoot:
    'a use case may import units, coordinators, queries, adapters, domain and files in its own folder, not another use case (see application/BOUNDARIES.md).',
  utils:
    'application helper folders may import only domain and other helpers (see application/BOUNDARIES.md).',
  types:
    'application helper folders may import only domain and other helpers (see application/BOUNDARIES.md).',
  interface:
    'interface must not import queries, adapters or infrastructure. Go through use cases, units or coordinators (see interface/BOUNDARIES.md).',
  infrastructure:
    'infrastructure may import only ports, domain and config (see infrastructure/BOUNDARIES.md).',
  compositionContext:
    'composition/context hooks may import only React and domain (see composition/BOUNDARIES.md).',
  composition:
    'composition may import interface, coordinator providers, domain and config only, not infrastructure, queries, adapters or legacy (see composition/BOUNDARIES.md).',
};

// Per-type adjustments that are not a plain allow-list.
const rules = HEXAGON_TYPES.filter(
  (t) => !['testing', 'config'].includes(t),
).map((from) => {
  // A type may import its own kind, except use cases: those may import only
  // files in their own use-case folder (see the allow rules below).
  const allowed = new Set([
    ...(ALLOWED_IMPORTS[from] ?? []),
    ...(USE_CASES.includes(from) ? [] : [from]),
  ]);
  const disallow = ALL_TYPES.filter((t) => !allowed.has(t));
  const rule = { from: [from], disallow, message: MESSAGES[from] };
  return rule;
});

// `config` may only import domain-free, hexagon-free code; `testing` is free.
rules.push({
  from: ['config'],
  disallow: ALL_TYPES.filter((t) => t !== 'config'),
  message: MESSAGES.config,
});

/**
 * Own-folder rule for use cases: a file in `useCases/Foo/` may import other
 * `useCases/Foo/` files, but not `useCases/Bar/`. Files directly in `useCases/`
 * are treated as one group. The general rule above forbids every use case as a
 * target; the plugin lets a later matching rule override an earlier one, so
 * these allow-rules come after it.
 */
rules.push(
  {
    from: [['useCases', { useCase: '*' }]],
    // eslint-disable-next-line no-template-curly-in-string -- plugin template
    allow: [['useCases', { useCase: '${from.useCase}' }]],
  },
  {
    from: ['useCasesRoot'],
    allow: ['useCasesRoot'],
  },
);

// Legacy is one-way: the hexagon must not import it.
rules.push({
  from: HEXAGON_TYPES,
  disallow: ['legacy'],
  message:
    'the hexagon must not import legacy code (src/{components,hooks,sections,types,functions}). Move what you need into the hexagon.',
});

export const boundariesElementTypesRule = [
  'error',
  { default: 'allow', rules },
];

/**
 * Production code (not tests, mocks or the testing layer) must not import the
 * testing layer. Merged into `@typescript-eslint/no-restricted-imports`.
 */
export const testingImportPattern = {
  group: ['@testing/*', '@testing'],
  message:
    'Production code must not import the testing layer (@testing/*). Only test and mock files may.',
};

export const testSupportFiles = [
  '**/*.test.{ts,tsx}',
  '**/*.mock.{ts,tsx}',
  '**/*mock.ts',
  '**/*.spec.{ts,tsx}',
  `${HEX}/testing/**`,
];

// ---------------------------------------------------------------------------
// Test and mock files
// ---------------------------------------------------------------------------
//
// Decided 2026-12-18 (#492). A test or mock file may import:
//   - its subject, approximated as any real module in its own element type
//     (its own layer folder; for use cases, its own use-case folder);
//   - domain, config and ports (types and pure code; see SHARED_CONTRACTS);
//   - any `import type`, except of infrastructure (types erase at build time);
//   - the `*.mock` files of any layer;
//   - `@testing`.
// It must not import real modules of another layer, and never infrastructure
// unless it is itself infrastructure's own test or mock.
//
// The element list for test files adds a `<type>Mock` twin of every element
// type, matching only mock files (`*.mock.ts(x)`, `*mock.ts`), placed before
// the real elements so a mock file is told apart from real code.

/** The mock-file twin of an element pattern, or null when it has none. */
function mockPattern(pattern) {
  if (pattern.endsWith('/**')) return `${pattern}/*mock.{ts,tsx}`;
  if (pattern.endsWith('*')) return `${pattern}mock.{ts,tsx}`;
  return null;
}

const MOCK_TWINS = boundaryElements
  .filter((e) => !['testing', 'config', 'legacy'].includes(e.type))
  .map((e) => {
    const patterns = [e.pattern].flat().map(mockPattern);
    if (patterns.includes(null)) return null;
    return { ...e, type: `${e.type}Mock`, pattern: patterns };
  })
  .filter(Boolean);

const MOCK_TYPES = MOCK_TWINS.map((e) => e.type);

export const testBoundaryElements = [
  boundaryElements[0], // testing (the `@testing` layer, always allowed)
  ...MOCK_TWINS,
  ...boundaryElements.slice(1),
];

/**
 * Real modules any test or mock file may import besides its own layer: domain
 * (types, schemas, pure functions, used to build test data), config, and the
 * ports (the contracts adapter mocks implement). Imports of these point
 * inward, so they hide no behaviour the test should be mocking.
 */
const SHARED_CONTRACTS = ['domain', 'config', 'ports'];

const TEST_ALL_TYPES = testBoundaryElements.map((e) => e.type);

const TEST_MESSAGE =
  'test and mock files may import their subject (the same layer folder), any `*.mock` file and @testing, not other real modules across layers, and never infrastructure outside its own tests (see testing/BOUNDARIES.md).';

const testRules = HEXAGON_TYPES.filter(
  (t) => !['testing', 'config'].includes(t),
).map((from) => {
  const allowed = new Set([
    'testing',
    ...SHARED_CONTRACTS,
    ...MOCK_TYPES,
    from,
  ]);
  // Use cases: own folder only, expressed by the allow rules below.
  if (USE_CASES.includes(from)) allowed.delete(from);
  const fromTypes = [from, `${from}Mock`].filter((t) =>
    TEST_ALL_TYPES.includes(t),
  );
  return {
    from: fromTypes,
    disallow: TEST_ALL_TYPES.filter((t) => !allowed.has(t)),
    // `import type` is not restricted: it erases at build time and couples
    // nothing at run time. Infrastructure is the exception, below.
    importKind: 'value',
    message: TEST_MESSAGE,
  };
});

// Infrastructure is off limits in every form, even as a type, except in
// infrastructure's own tests and mocks.
testRules.push({
  from: [...HEXAGON_TYPES, ...MOCK_TYPES].filter(
    (t) => t !== 'infrastructure' && t !== 'infrastructureMock',
  ),
  disallow: ['infrastructure'],
  message:
    "only infrastructure's own tests and mocks may import infrastructure (see testing/BOUNDARIES.md).",
});

testRules.push(
  {
    from: [
      ['useCases', { useCase: '*' }],
      ['useCasesMock', { useCase: '*' }],
    ],
    // eslint-disable-next-line no-template-curly-in-string -- plugin template
    allow: [['useCases', { useCase: '${from.useCase}' }]],
  },
  {
    from: ['useCasesRoot', 'useCasesRootMock'],
    allow: ['useCasesRoot'],
  },
  {
    from: [...HEXAGON_TYPES, ...MOCK_TYPES],
    disallow: ['legacy'],
    message:
      'the hexagon must not import legacy code (src/{components,hooks,sections,types,functions}). Move what you need into the hexagon.',
  },
);

export const testBoundariesElementTypesRule = [
  'error',
  { default: 'allow', rules: testRules },
];

/** Test and mock files inside the hexagon, outside the testing layer itself. */
export const hexagonTestFiles = [
  `${HEX}/**/*.{test,spec}.{ts,tsx}`,
  `${HEX}/**/*mock.{ts,tsx}`,
];
