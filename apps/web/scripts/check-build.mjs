// Post-build gate: every public page must ship its <h1> in the static HTML and must not stream its content
// through Suspense (a `<template id="B:...">` means the content arrives late, which crawlers may miss).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// CI runs this check; Vercel's own build skips it.
if (process.env.VERCEL) process.exit(0);

const PAGES = { '/': 'index.html', '/pricing/': 'pricing.html', '/privacy/': 'privacy.html', '/terms/': 'terms.html' };
const MIN_PAGES = 4;
const root = join(import.meta.dirname, '..', process.env.NEXT_DIST_DIR ?? '.next', 'server', 'app');

const failures = [];
let found = 0;
for (const [route, file] of Object.entries(PAGES)) {
  const path = join(root, file);
  if (!existsSync(path)) {
    failures.push(`${route}: no prerendered file at ${file}`);
    continue;
  }
  found++;
  const html = readFileSync(path, 'utf8');
  if (!/<h1[\s>]/.test(html)) failures.push(`${route}: no <h1> in the static HTML`);
  if (html.includes('<template id="B:')) failures.push(`${route}: content is streamed through Suspense`);
}
if (found < MIN_PAGES) failures.push(`only ${found} prerendered pages found, expected at least ${MIN_PAGES}`);

if (failures.length > 0) {
  console.error('Build check failed:\n- ' + failures.join('\n- '));
  process.exit(1);
}
console.log(`Build check passed for ${found} pages.`);
