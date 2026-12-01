import type { ColorRef } from './primitives.ts';

export const themes = ['light', 'dark'] as const;
export type Theme = (typeof themes)[number];

/**
 * Layer 2: meaning. Components say "the page background" or "text that is less important", never "ink 50".
 * Each role names a palette colour for light and for dark, so a new theme is one more column here.
 */
export const colors = {
  // Surfaces, from the back: the app frame and page ground, the white sheet and cards, a quiet fill, the selected nav row
  canvas: { light: 'ink.50', dark: 'graphite.950' },
  surface: { light: 'ink.0', dark: 'graphite.900' },
  subtle: { light: 'ink.100', dark: 'graphite.850' },
  active: { light: 'ink.150', dark: 'graphite.750' },
  // Text in three tiers; every one holds 4.5:1 on every surface
  fg: { light: 'ink.900', dark: 'graphite.50' },
  'fg-muted': { light: 'ink.600', dark: 'graphite.300' },
  'fg-subtle': { light: 'ink.500', dark: 'graphite.400' },
  // Lines in three steps: row rules, card edges, control borders
  'line-subtle': { light: 'ink.100', dark: 'graphite.800' },
  line: { light: 'ink.200', dark: 'graphite.750' },
  'line-strong': { light: 'ink.300', dark: 'graphite.700' },
  // The one filled action per screen: near-black, inverted on dark
  primary: { light: 'ink.900', dark: 'graphite.50' },
  'primary-hover': { light: 'ink.700', dark: 'graphite.200' },
  'on-primary': { light: 'ink.0', dark: 'graphite.950' },
  // Saffron, the brand. As a fill it takes dark text; on data and as text use accent-fg, which holds contrast
  accent: { light: 'saffron.500', dark: 'saffron.500' },
  'accent-hover': { light: 'saffron.600', dark: 'saffron.600' },
  'on-accent': { light: 'ink.950', dark: 'ink.950' },
  'accent-subtle': { light: 'saffron.100', dark: 'saffron.900' },
  'accent-fg': { light: 'saffron.700', dark: 'saffron.400' },
  // Meaning only, as pale pairs: the ink of a hue on a tint of itself
  'ok-fg': { light: 'green.700', dark: 'green.400' },
  'ok-bg': { light: 'green.100', dark: 'green.900' },
  'danger-fg': { light: 'red.600', dark: 'red.400' },
  'danger-bg': { light: 'red.100', dark: 'red.900' },
  'warning-fg': { light: 'amber.800', dark: 'amber.300' },
  'warning-bg': { light: 'amber.50', dark: 'amber.900' },
  'warning-line': { light: 'amber.200', dark: 'amber.700' },
  // The dim layer behind a dialog
  overlay: { light: 'ink.950', dark: 'ink.950' },
  // Keyboard focus
  focus: { light: 'ink.900', dark: 'graphite.50' },
  // The dusk scene of the marketing pages. It is dark in both themes, so these do not change
  'scene-top': { light: 'dusk.900', dark: 'dusk.900' },
  'scene-mid': { light: 'dusk.700', dark: 'dusk.700' },
  'scene-far': { light: 'dusk.500', dark: 'dusk.500' },
  'scene-ground': { light: 'dusk.950', dark: 'dusk.950' },
  'scene-glow': { light: 'ember.500', dark: 'ember.500' },
  'on-scene': { light: 'dusk.50', dark: 'dusk.50' },
  'on-scene-soft': { light: 'dusk.300', dark: 'dusk.300' },
} as const satisfies Record<string, Record<Theme, ColorRef>>;

export type ColorRole = keyof typeof colors;

/** Shadows are not palette colours, so each theme carries its own value. */
export const shadows = {
  sheet: {
    light: '0 1px 2px rgb(16 19 21 / 8%), 0 8px 24px rgb(16 19 21 / 6%)',
    dark: '0 1px 2px rgb(0 0 0 / 40%), 0 8px 24px rgb(0 0 0 / 30%)',
  },
  pop: { light: '0 12px 32px rgb(16 19 21 / 14%)', dark: '0 12px 32px rgb(0 0 0 / 55%)' },
} as const satisfies Record<string, Record<Theme, string>>;

export type ShadowRole = keyof typeof shadows;
