import path from 'node:path';
import { loadEnvConfig } from '@next/env';
import type { NextConfig } from 'next';
import { securityHeaders } from './src/lib/security';

// Next looks for .env in the app folder; in this monorepo it lives at the repo root.
const repoRoot = path.resolve(process.cwd(), '../..');
// forceReload: Next has already loaded (an empty) env for this app folder and caches it.
loadEnvConfig(repoRoot, process.env.NODE_ENV !== 'production', console, true);

// A loop instead of a regex: a trailing-slash regex can backtrack quadratically.
function trimTrailingSlashes(path: string): string {
  let end = path.length;
  while (end > 0 && path[end - 1] === '/') end--;
  return path.slice(0, end);
}

// SITE_URL is read once, here. A path in it (a project page on GitHub Pages, say) becomes the basePath.
const SITE_URL = process.env.SITE_URL ?? 'http://localhost:3000';
const basePath = trimTrailingSlashes(new URL(SITE_URL).pathname);

// The existing .env uses Vite's VITE_ prefix. Next only exposes NEXT_PUBLIC_ variables to the browser,
// so mirror one to the other here and leave .env untouched. Rename the keys in .env whenever convenient.
const mirrored = Object.fromEntries(
  Object.entries(process.env)
    .filter(([k]) => k.startsWith('VITE_'))
    .map(([k, v]) => ['NEXT_PUBLIC_' + k.slice('VITE_'.length), v ?? '']),
);

const config: NextConfig = {
  env: { ...mirrored, NEXT_PUBLIC_SITE_URL: SITE_URL, NEXT_PUBLIC_BASE_PATH: basePath },
  basePath,
  // The e2e build goes in .next/e2e, so it never replaces the real build or collides with `next dev`
  distDir: process.env.NEXT_DIST_DIR ?? '.next',
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  reactCompiler: true,
  transpilePackages: ['@parao/ui', '@parao/quote', '@parao/tokens'],
  turbopack: { root: repoRoot },
  headers: () => Promise.resolve([{ source: '/:path*', headers: securityHeaders }]),
};

export default config;
