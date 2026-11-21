// Pre-commit gate: no staged source file over 250 lines. Big files are where tests and reviews give up.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const MAX_LINES = 250;
const IS_SOURCE = /(?:^|\/)src\/.*\.(?:ts|tsx|js|css|scss)$/;
// Generated output and verbatim fixtures are allowed to be long
const EXEMPT = /(?:^|\/)(?:generated|fixtures)\//;

// NOSONAR: fixed argv and no shell; the output is a list of paths git itself reports
const staged = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACM'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => IS_SOURCE.test(f) && !EXEMPT.test(f));

const tooLong = staged.map((file) => ({ file, lines: readFileSync(file, 'utf8').split('\n').length })).filter((f) => f.lines > MAX_LINES);

if (tooLong.length > 0) {
  console.error(`Files over ${MAX_LINES} lines; split them before committing:`);
  for (const { file, lines } of tooLong) console.error(`  ${file} (${lines} lines)`);
  process.exit(1);
}
