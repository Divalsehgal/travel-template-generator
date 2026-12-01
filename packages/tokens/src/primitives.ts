/**
 * Layer 1: raw values. Nothing in the apps may use these directly: they are only ever reached through a semantic
 * token (see semantic.ts). A palette change is a change to this file; a meaning change is a change to the other.
 */
export const palette = {
  // Light neutrals with a faint pine cast: the Himalayan stone the product's trips run through, low enough in chroma to stay grey
  ink: {
    0: '#ffffff',
    50: '#f5f7f5',
    100: '#eef1ef',
    150: '#e6eae7',
    200: '#dfe3e0',
    300: '#c8cdca',
    500: '#5f6661',
    600: '#4a504c',
    700: '#353a36',
    900: '#141715',
    950: '#0e110f',
  },
  // Dark neutrals with no hue at all: a navy or slate dark reads as a template
  graphite: {
    50: '#f2f2f2',
    200: '#d4d4d4',
    300: '#b4b4b4',
    400: '#949494',
    700: '#3d3d3d',
    750: '#2a2a2a',
    800: '#222222',
    850: '#1b1b1b',
    900: '#141414',
    950: '#0a0a0a',
  },
  saffron: { 100: '#fff1cc', 400: '#f7b733', 500: '#f5a300', 600: '#d98e00', 700: '#8f5d00', 900: '#3b2a05' },
  dusk: { 50: '#f4f5fb', 300: '#c9cee8', 500: '#4b5590', 700: '#2e3a6e', 900: '#141a33', 950: '#0f1226' },
  ember: { 500: '#e8893a' },
  green: { 100: '#dcfae5', 400: '#3fc07a', 700: '#17663f', 900: '#172a1d' },
  red: { 100: '#ffedea', 400: '#ef6b7b', 600: '#b3261e', 900: '#2c1a20' },
  amber: { 50: '#fffbeb', 200: '#fde68a', 300: '#f5c35b', 700: '#5c4416', 800: '#92400e', 900: '#2a2110' },
} as const;

type Palette = typeof palette;
/** A reference such as "ink.900": the only way a semantic token may name a colour. */
export type ColorRef = { [F in keyof Palette]: `${F}.${keyof Palette[F] & (string | number)}` }[keyof Palette];

/** The spacing unit. Every space in the product is a multiple of it (Tailwind's p-4 is 4 units, 16px). */
export const spacingUnit = '0.25rem';

export const radius = { sm: '6px', md: '8px', lg: '12px', xl: '16px', full: '9999px' } as const;

export const fontFamily = {
  display: "var(--font-bricolage), 'Segoe UI', system-ui, sans-serif",
  text: "var(--font-instrument), 'Segoe UI', system-ui, sans-serif",
} as const;

export const fontSize = {
  xs: { size: '0.75rem', lineHeight: '1.5' },
  sm: { size: '0.875rem', lineHeight: '1.5' },
  md: { size: '1rem', lineHeight: '1.5' },
  lg: { size: '1.25rem', lineHeight: '1.4' },
  // Screen titles in the app
  title: { size: '1.375rem', lineHeight: '1.3' },
  xl: { size: '1.75rem', lineHeight: '1.2' },
  '2xl': { size: '2.5rem', lineHeight: '1.1' },
  hero: { size: 'clamp(2.5rem, 5.4vw, 4.25rem)', lineHeight: '1.05' },
} as const;

export const motion = {
  duration: { fast: '120ms', base: '200ms', instant: '0.01ms' },
  easing: 'cubic-bezier(0.2, 0, 0, 1)',
} as const;

/** Colours an agency can pick for its own quotes. Not Parao's palette: they are the customer's brand, so they are the one colour list outside the tokens' themes. */
export const brandPresets = ['#1f4d3a', '#0f5c7a', '#b4412b', '#6b3fa0', '#a8232f', '#1d3557'] as const;

export const container = { page: '75rem', sheet: '210mm' } as const;
