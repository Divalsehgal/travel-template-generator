import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { contrast } from './contrast.ts';
import { tailwindCss, themeVariable, tokensCss } from './css.ts';
import { palette, spacingUnit, type ColorRef } from './primitives.ts';
import { colors, shadows, themes, type ColorRole, type Theme } from './semantic.ts';

const hex = (ref: ColorRef) => {
  const [family, step] = ref.split('.') as [keyof typeof palette, string];
  return (palette[family] as Record<string, string>)[step] as string;
};
const resolve = (role: ColorRole, theme: Theme) => hex(colors[role][theme]);
const read = (name: string) => readFileSync(new URL(`./${name}`, import.meta.url), 'utf8');

describe('contrast', () => {
  it('is 21 for black on white and 1 for the same colour, in either order', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrast('#ffffff', '#000000')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#777777')).toBe(1);
  });
});

describe('semantic colours', () => {
  const roles = Object.keys(colors) as ColorRole[];

  it.each(roles)('%s names a real palette colour for every theme', (role) => {
    for (const theme of themes) expect(hex(colors[role][theme])).toMatch(/^#[\da-f]{6}$/);
  });

  it('changes the neutral surfaces and text between light and dark', () => {
    for (const role of ['canvas', 'surface', 'fg', 'primary'] as const) expect(resolve(role, 'light')).not.toBe(resolve(role, 'dark'));
  });

  it('keeps the dusk scene and the saffron accent the same in both themes', () => {
    for (const role of roles.filter((r) => r.startsWith('scene-') || r === 'on-scene' || r === 'on-scene-soft' || r === 'accent' || r === 'on-accent')) {
      expect(resolve(role, 'light')).toBe(resolve(role, 'dark'));
    }
  });
});

// [text, background, minimum ratio]: 4.5 for text, 3 for interface parts
const PAIRS: [ColorRole, ColorRole, number][] = [
  ['fg', 'canvas', 4.5],
  ['fg', 'surface', 4.5],
  ['fg', 'subtle', 4.5],
  ['fg-muted', 'canvas', 4.5],
  ['fg-muted', 'surface', 4.5],
  ['fg-subtle', 'canvas', 4.5],
  ['fg-subtle', 'surface', 4.5],
  ['on-primary', 'primary', 4.5],
  ['on-primary', 'primary-hover', 4.5],
  ['on-accent', 'accent', 4.5],
  ['on-accent', 'accent-hover', 4.5],
  ['fg', 'accent-subtle', 4.5],
  ['accent-fg', 'accent-subtle', 4.5],
  ['accent-fg', 'canvas', 4.5],
  ['accent-fg', 'surface', 4.5],
  ['fg-subtle', 'subtle', 4.5],
  ['fg', 'active', 4.5],
  ['accent-fg', 'subtle', 3],
  ['ok-fg', 'ok-bg', 4.5],
  ['ok-fg', 'surface', 4.5],
  ['warning-fg', 'warning-bg', 4.5],
  ['danger-fg', 'danger-bg', 4.5],
  ['danger-fg', 'surface', 4.5],
  ['on-scene', 'scene-top', 4.5],
  ['on-scene', 'scene-mid', 4.5],
  ['on-scene-soft', 'scene-top', 4.5],
  ['on-scene-soft', 'scene-mid', 4.5],
  ['focus', 'canvas', 3],
  ['focus', 'surface', 3],
  ['line-strong', 'surface', 1.25],
];

describe.each(themes)('contrast in the %s theme', (theme) => {
  it.each(PAIRS)('%s on %s is at least %s:1', (fg, bg, min) => {
    expect(contrast(resolve(fg, theme), resolve(bg, theme))).toBeGreaterThanOrEqual(min);
  });
});

describe('generated css', () => {
  it('has a light block, a dark block, and follows the system until a theme is chosen', () => {
    const css = tokensCss();
    expect(css).toContain(":root,\n[data-theme='light']");
    expect(css).toContain("[data-theme='dark'] {");
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain(":root:not([data-theme='light'])");
  });

  it('defines every role and shadow in every theme block', () => {
    const css = tokensCss();
    for (const name of [...Object.keys(colors), ...Object.keys(shadows).map((s) => `shadow-${s}`)]) {
      expect(css.split(`${themeVariable(name)}:`).length - 1).toBe(themes.length + 1); // light, dark, and the system-dark media block
    }
  });

  it('clears Tailwind’s defaults so only tokens exist as classes', () => {
    const css = tailwindCss();
    for (const reset of ['--color-*', '--shadow-*', '--radius-*', '--font-*', '--text-*', '--ease-*', '--container-*'])
      expect(css).toContain(`${reset}: initial;`);
    expect(css).toContain('--spacing: 0.25rem;');
    expect(css).toContain('@utility duration-fast {\n  transition-duration: var(--duration-fast);\n}');
    expect(css).toContain('@utility duration-base {\n  transition-duration: var(--duration-base);\n}');
    expect(tokensCss()).toContain('--duration-instant: 0.01ms;');
    expect(spacingUnit).toBe('0.25rem');
    expect(css).toContain('--color-canvas: var(--theme-canvas);');
    expect(css).toContain("@custom-variant dark (&:where([data-theme='dark'], [data-theme='dark'] *));");
  });

  it('only refers to theme variables that the theme blocks define', () => {
    const defined = new Set([...tokensCss().matchAll(/(--theme-[\w-]+):/g)].map((m) => m[1]));
    for (const css of [tailwindCss()]) {
      for (const [, name] of css.matchAll(/var\((--theme-[\w-]+)\)/g)) expect(defined.has(name as string)).toBe(true);
    }
  });

  it('is exactly what is committed, so a token change cannot ship without regenerating', () => {
    expect(read('tokens.css')).toBe(tokensCss());
    expect(read('tailwind.css')).toBe(tailwindCss());
  });
});
