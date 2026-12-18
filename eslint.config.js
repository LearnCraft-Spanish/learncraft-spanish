import antfu from '@antfu/eslint-config';
import prettierConfig from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';

// Import our custom rules
import {
  boundariesElementTypesRule,
  boundaryElements,
  hexagonTestFiles,
  testBoundariesElementTypesRule,
  testBoundaryElements,
  testingImportPattern,
  testSupportFiles,
} from './eslint-rules/boundaries.js';
import customRules from './eslint-rules/index.js';

const restrictedImportPatterns = [
  {
    group: [
      '../**/*',
      './**/*',
      // Exclude stylesheets
      '!./**/*.css',
      '!./**/*.scss',
      // However, deep relative imports are still not allowed
    ],
    message: 'Use aliased imports (e.g., @domain/*) instead of relative paths.',
  },
  {
    group: ['src/hexagon/**'],
    message:
      'Use aliased imports (@domain/*, @application/*, etc.) instead of src/hexagon/* paths.',
  },
];

export default antfu(
  {
    react: true,
    typescript: true,
    stylistic: false,
    languageOptions: {
      globals: {
        describe: true,
        it: true,
        expect: true,
        vi: true,
        beforeAll: true,
        beforeEach: true,
        afterEach: true,
        afterAll: true,
      },
    },
    plugins: {
      boundaries,
    },
    rules: {
      'no-console': ['error', { allow: ['error'] }],
    },
    extends: ['eslint-config-prettier'],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    ignores: ['**/*.md'],
  },
  {
    files: ['**/*.test.{ts,tsx,js,jsx}'],
    languageOptions: {
      globals: {
        describe: true,
        it: true,
        expect: true,
        vi: true,
      },
    },
  },
  {
    ignores: [
      'pnpm-lock.yaml',
      'src/components/Coaching/old/**',
      'node_modules/',
      '**/mocks/data/**/*.js',
      '*.yml',
      '**/*.md',
      // Separate tooling package: CLI scripts use top-level await + console.log
      '.gauntlet/**',
    ],
  },
  {
    files: [
      '**/*.mock.ts',
      '**/*.mock.tsx',
      '**/*.test.ts',
      '**/*.test.tsx',
      'src/hexagon/testing/setupTests.ts',
    ],
    rules: {
      'react-hooks-extra/no-unnecessary-use-prefix': 'off',
    },
  },
  // no-untyped-mocks: mock files only, not test files (eslint-rules/no-untyped-mocks.js)
  {
    files: [
      'src/hexagon/**/*.mock.{ts,tsx}',
      'src/hexagon/**/*mock.ts',
      'src/hexagon/**/adapters/*Adapter.mock.ts',
    ],
    ...customRules,
    rules: {
      'custom/no-untyped-mocks': 'error',
    },
  },

  // TypeScript-specific rules
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      // Prefer TS type-only imports where possible
      '@typescript-eslint/consistent-type-imports': [
        'error',
        { prefer: 'type-imports' },
      ],
    },
  },
  // Boundaries plugin configuration. Elements and rules live in
  // eslint-rules/boundaries.js; see src/hexagon/BOUNDARIES.md.
  {
    files: ['src/hexagon/**/*.{ts,tsx}'],
    settings: {
      'boundaries/elements': boundaryElements,
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './tsconfig.json',
        },
      },
    },
    rules: {
      // Ban all relative imports in hexagon; require aliases (@domain/* etc.)
      'no-restricted-imports': 'off',
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: restrictedImportPatterns },
      ],
      'boundaries/element-types': boundariesElementTypesRule,
    },
  },
  // Test and mock files: own subject, any *.mock file and @testing only (#492).
  {
    files: hexagonTestFiles,
    ignores: ['src/hexagon/testing/**'],
    settings: { 'boundaries/elements': testBoundaryElements },
    rules: { 'boundaries/element-types': testBoundariesElementTypesRule },
  },
  // Production code must not import the testing layer (tests and mocks may).
  {
    files: ['src/hexagon/**/*.{ts,tsx}'],
    ignores: testSupportFiles,
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        { patterns: [...restrictedImportPatterns, testingImportPattern] },
      ],
    },
  },

  // Application hooks must declare their return type (the contract reads from the signature).
  {
    files: ['src/hexagon/application/**/*.{ts,tsx}'],
    ignores: [
      '**/*.test.{ts,tsx}',
      '**/*.mock.{ts,tsx}',
      '**/mocks/**',
      '**/*.spec.{ts,tsx}',
    ],
    rules: {
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        {
          allowExpressions: true,
          allowTypedFunctionExpressions: true,
          allowHigherOrderFunctions: true,
        },
      ],
    },
  },

  prettierConfig,
);
