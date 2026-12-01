import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ESLint } from 'eslint';
import stylelint from 'stylelint';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('../../../', import.meta.url));

describe('no SCSS', () => {
  it('has no SCSS file anywhere: styles are Tailwind classes built from the tokens', () => {
    const scss = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '*.scss'], { cwd: root, encoding: 'utf8' })
      .split('\n')
      .filter((f) => f && existsSync(`${root}${f}`));
    expect(scss).toEqual([]);
  });
});

describe('stylelint refuses values that are not tokens', () => {
  const lint = async (code: string) => {
    const { results } = await stylelint.lint({ code, codeFilename: `${root}packages/ui/src/New/styles.css`, cwd: root });
    return (results[0]?.warnings ?? []).filter((w) => w.severity === 'error').map((w) => w.rule);
  };

  it.each([
    ['a hex colour', '.a { color: #fff; }', 'color-no-hex'],
    ['a colour function', '.a { color: rgb(0 0 0); }', 'function-disallowed-list'],
    ['a named colour', '.a { color: red; }', 'color-named'],
    ['a pixel padding', '.a { padding: 13px; }', 'declaration-property-value-disallowed-list'],
    ['a rem gap', '.a { gap: 0.5rem; }', 'declaration-property-value-disallowed-list'],
    ['a raw radius', '.a { border-radius: 4px; }', 'declaration-property-value-disallowed-list'],
    ['a raw font size', '.a { font-size: 14px; }', 'declaration-property-value-disallowed-list'],
    ['a raw duration', '.a { transition: color 150ms; }', 'declaration-property-value-disallowed-list'],
    ['a raw font family', '.a { font-family: Arial; }', 'declaration-property-value-disallowed-list'],
    ['!important', '.a { color: var(--fg) !important; }', 'declaration-no-important'],
  ])('rejects %s', async (_name, css, rule) => {
    expect(await lint(css)).toContain(rule);
  });

  it('accepts tokens, calc over tokens, and zero', async () => {
    for (const css of [
      '.a { padding: var(--s-4) 0; }',
      '.a { gap: calc(2 * var(--s-3)); }',
      '.a { color: var(--fg); }',
      '.a { border-radius: var(--r-lg); }',
    ]) {
      expect(await lint(css)).toEqual([]);
    }
  });
});

describe('eslint refuses what is not a token', () => {
  const eslint = new ESLint({ cwd: root });
  const messages = async (code: string) => {
    const [result] = await eslint.lintText(code, { filePath: `${root}apps/web/src/components/ThemeScript.tsx` });
    return (result?.messages ?? []).map((m) => m.ruleId);
  };
  const page = (cls: string) => `export const A = () => <div className="${cls}" />;\n`;

  it.each([
    ['an inline style', 'export const A = () => <div style={{ margin: 3 }} />;\n', 'no-restricted-syntax'],
    ['a colour literal', "export const c = '#ff00aa';\n", 'no-restricted-syntax'],
    ['a colour function', "export const c = 'rgb(1 2 3)';\n", 'no-restricted-syntax'],
    ['an arbitrary value', page('w-[13px]'), 'better-tailwindcss/no-restricted-classes'],
    ['an arbitrary property', page('[color:red]'), 'better-tailwindcss/no-restricted-classes'],
    ['a class that is not a token', page('bg-red-500'), 'better-tailwindcss/no-unknown-classes'],
    ['a raw colour class', page('text-white'), 'better-tailwindcss/no-unknown-classes'],
  ])('rejects %s', async (_name, code, rule) => {
    expect(await messages(code)).toContain(rule);
  });

  it('accepts semantic colour and scale spacing classes', async () => {
    const ruleIds = await messages(page('rounded-lg bg-canvas p-4 text-fg shadow-sheet'));
    expect(ruleIds.filter((id) => id === 'no-restricted-syntax' || id?.startsWith('better-tailwindcss/'))).toEqual([]);
  });
}, 60_000);
