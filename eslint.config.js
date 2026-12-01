import js from '@eslint/js';
import vitest from '@vitest/eslint-plugin';
import prettier from 'eslint-config-prettier';
import { createTypeScriptImportResolver } from 'eslint-import-resolver-typescript';
import importX from 'eslint-plugin-import-x';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import regexp from 'eslint-plugin-regexp';
import unicorn from 'eslint-plugin-unicorn';
import globals from 'globals';
import tailwind from 'eslint-plugin-better-tailwindcss';
import tseslint from 'typescript-eslint';

const tsFiles = ['**/*.{ts,tsx}'];
const testFiles = ['**/*.test.{ts,tsx}', '**/test/**'];

export default tseslint.config(
  { ignores: ['**/.next/**', '**/coverage/**', '**/.turbo/**', '**/node_modules/**', 'graphify-out/**', 'apps/web/next-env.d.ts'] },

  js.configs.recommended,
  ...tseslint.configs.strict,
  ...tseslint.configs.stylistic,
  react.configs.flat.recommended,
  react.configs.flat['jsx-runtime'],
  reactHooks.configs.flat.recommended,
  jsxA11y.flatConfigs.recommended,
  regexp.configs['flat/recommended'],

  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    settings: {
      react: { version: 'detect' },
      // One resolver pass over every workspace so `@parao/*` and `@/` imports resolve
      'import-x/resolver-next': [
        createTypeScriptImportResolver({ project: ['apps/*/tsconfig.json', 'packages/*/tsconfig.json'], noWarnOnMultipleProjects: true }),
      ],
    },
    plugins: { 'import-x': importX, unicorn },
    rules: {
      eqeqeq: ['error', 'smart'],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'require-await': 'error',

      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports', prefer: 'type-imports' }],
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' }],

      'react/no-array-index-key': 'error',
      'react/jsx-key': 'error',
      'react/prop-types': 'off',

      'import-x/no-duplicates': 'error',
      'import-x/order': ['error', { groups: ['builtin', 'external', 'internal', ['parent', 'sibling', 'index']], 'newlines-between': 'never' }],

      // These mirror SonarCloud rules, so Sonar stays clean without a separate pass
      'unicorn/prefer-number-properties': 'error',
      'unicorn/prefer-string-replace-all': 'error',
      'unicorn/prefer-code-point': 'error',
      'unicorn/prefer-at': 'error',
      'unicorn/prefer-string-raw': 'error',
      'unicorn/no-new-array': 'error',
      'unicorn/new-for-builtins': 'error',
      'regexp/no-super-linear-backtracking': 'error',
      'regexp/no-super-linear-move': 'error',

      'max-lines': ['error', { max: 250, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['warn', { max: 80, skipBlankLines: true, skipComments: true }],
      complexity: ['warn', 15],
      'max-depth': ['warn', 4],
    },
  },

  // Type-aware rules cost a full program build, so only where they matter: app and package source
  {
    files: tsFiles,
    ignores: testFiles,
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: { '@typescript-eslint/no-floating-promises': 'error' },
  },

  {
    files: testFiles,
    plugins: { vitest },
    rules: {
      ...vitest.configs.recommended.rules,
      'vitest/prefer-to-have-length': 'error',
      'vitest/expect-expect': 'error',
      'max-lines-per-function': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      // Mocks stand in for async or class-shaped APIs without doing anything
      'require-await': 'off',
      '@typescript-eslint/no-empty-function': 'off',
      '@typescript-eslint/no-extraneous-class': 'off',
    },
  },

  // Design tokens are the only source of colour, space, type and motion. Anything else is a build error.
  {
    files: ['apps/web/**/*.{ts,tsx}', 'packages/ui/**/*.{ts,tsx}'],
    ignores: testFiles,
    plugins: { 'better-tailwindcss': tailwind },
    settings: { 'better-tailwindcss': { entryPoint: `${import.meta.dirname}/apps/web/src/app/globals.css` } },
    rules: {
      // Tailwind's theme is cleared in @parao/tokens, so a class that is not a token does not exist
      'better-tailwindcss/no-unknown-classes': 'error',
      'better-tailwindcss/no-conflicting-classes': 'error',
      'better-tailwindcss/no-duplicate-classes': 'error',
      'better-tailwindcss/no-deprecated-classes': 'error',
      'better-tailwindcss/no-unnecessary-whitespace': 'error',
      'better-tailwindcss/enforce-consistent-class-order': 'error',
      'better-tailwindcss/enforce-canonical-classes': 'error',
      'better-tailwindcss/enforce-shorthand-classes': 'error',
      'better-tailwindcss/no-restricted-classes': [
        'error',
        {
          restrict: [
            { pattern: String.raw`^(?!\[).+-\[.+\]$`, message: 'No arbitrary values (w-[13px], text-[#fff]). Use a token, or add one to @parao/tokens.' },
            { pattern: String.raw`^\[[a-z-]+:.+\]$`, message: 'No arbitrary properties ([color:red]). Use a token class.' },
            { pattern: '^!|!$', message: 'No !important. Fix the order of the styles instead.' },
          ],
        },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector: "JSXAttribute[name.name='style']",
          message: 'No inline styles. Use token classes; a runtime value goes in a CSS variable with a documented eslint-disable.',
        },
        {
          selector: String.raw`Literal[value=/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i]`,
          message: 'No colour literals. Use a semantic colour token from @parao/tokens.',
        },
        {
          selector: String.raw`Literal[value=/^(?:rgb|hsl|oklch|oklab|lab|lch|color)a?\(/i]`,
          message: 'No colour functions. Use a semantic colour token from @parao/tokens.',
        },
        {
          selector: String.raw`TemplateElement[value.raw=/#[\da-f]{6}\b/i]`,
          message: 'No colour literals in templates. Use a semantic colour token from @parao/tokens.',
        },
      ],
    },
  },

  // The share image is drawn by Satori, which only understands inline styles. Its colours still come from the tokens.
  {
    files: ['apps/web/src/app/og.png/route.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: String.raw`Literal[value=/^#(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i]`,
          message: 'No colour literals. Use the palette from @parao/tokens.',
        },
      ],
    },
  },

  // Next route files must default-export and may be long-named; scripts are plain Node
  { files: ['**/scripts/**', '*.js', '*.ts'], rules: { 'no-console': 'off' } },

  prettier,
);
