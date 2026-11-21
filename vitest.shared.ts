import { defineConfig } from 'vitest/config';

interface WorkspaceOptions {
  // Extra options for the node project (the .test.ts files)
  node?: Record<string, unknown>;
  // Extra options for the jsdom project (the .test.tsx files)
  dom?: Record<string, unknown>;
  coverage?: { include?: string[]; exclude?: string[] };
  alias?: Record<string, string>;
}

/**
 * Every workspace's vitest.config.ts is a call to this, so thresholds and projects stay identical.
 * A `.test.ts` file can opt into jsdom with `// @vitest-environment jsdom`.
 */
export function workspaceConfig({ node = {}, dom = {}, coverage = {}, alias = {} }: WorkspaceOptions = {}) {
  return defineConfig({
    esbuild: { jsx: 'automatic' },
    resolve: { alias },
    test: {
      testTimeout: 30_000,
      passWithNoTests: true,
      coverage: {
        provider: 'v8',
        reporter: ['text-summary', 'lcov'],
        include: coverage.include ?? ['src/**'],
        exclude: ['**/*.test.{ts,tsx}', '**/index.ts', '**/*.d.ts', ...(coverage.exclude ?? [])],
        thresholds: { lines: 90, statements: 90, functions: 90, branches: 85 },
      },
      projects: [
        { extends: true, test: { name: 'node', include: ['src/**/*.test.ts'], environment: 'node', ...node } },
        {
          extends: true,
          test: {
            name: 'dom',
            include: ['src/**/*.test.tsx'],
            environment: 'jsdom',
            setupFiles: [new URL('vitest.setup.dom.ts', import.meta.url).pathname],
            ...dom,
          },
        },
      ],
    },
  });
}
