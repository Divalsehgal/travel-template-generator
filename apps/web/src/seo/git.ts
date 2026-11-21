import { execFileSync } from 'node:child_process';
import path from 'node:path';

const repoRoot = path.resolve(process.cwd(), '../..');

/** ISO date of the last commit that touched a file, or undefined outside a git checkout (CI needs fetch-depth 0). */
export function gitDate(file: string): string | undefined {
  try {
    // NOSONAR: fixed argv and no shell; `file` comes from the static page list in sitemap.ts, never from a request
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', file], { cwd: repoRoot, encoding: 'utf8' }).trim();
    return out || undefined;
  } catch {
    return undefined;
  }
}
