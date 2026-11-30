// Fails when any text/background token pair used in the UI drops under WCAG AA (4.5:1 for text).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(import.meta.dirname, '..', 'src', 'styles', 'tokens.css'), 'utf8');
const token = (name) => {
  const match = new RegExp(String.raw`--${name}:\s*#([\da-f]{3,6})\b`, 'i').exec(css);
  if (!match) throw new Error(`Token --${name} not found in tokens.css`);
  // Stylelint shortens #ffffff to #fff, so expand three-digit hex before using it
  const hex = match[1].length === 3 ? [...match[1]].map((c) => c + c).join('') : match[1];
  return '#' + hex;
};

const channel = (c) => (c <= 0.039_28 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(Number.parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

// [foreground, background, where it is used]
const PAIRS = [
  ['ink-900', 'paper', 'body text'],
  ['ink-900', 'canvas', 'body text on the page background'],
  ['ink-700', 'paper', 'secondary text'],
  ['ink-500', 'paper', 'muted text and labels'],
  ['ink-500', 'canvas', 'muted text on the page background'],
  ['paper', 'ink-900', 'primary button and dark panels'],
  ['ink-300', 'ink-900', 'muted text on dark panels'],
  ['on-dusk', 'dusk-700', 'text on the dusk scene, where the sky is lightest'],
  ['on-dusk-soft', 'dusk-700', 'softer text on the dusk scene'],
  ['ink-950', 'saffron-500', 'accent button (saffron is a fill, never text)'],
  ['ink-900', 'saffron-100', 'sent status pill'],
  ['ok-600', 'ok-100', 'accepted status pill'],
  ['bad-600', 'bad-100', 'lost status pill'],
  ['bad-600', 'paper', 'error text'],
  ['ink-700', 'mist', 'draft status pill'],
];

let failed = 0;
for (const [fg, bg, use] of PAIRS) {
  const r = ratio(token(fg), token(bg));
  const ok = r >= 4.5;
  if (!ok) failed++;
  console.log(`${ok ? 'pass' : 'FAIL'}  ${r.toFixed(2)}  ${fg} on ${bg}  (${use})`);
}
if (failed > 0) {
  console.error(`\n${failed} pair(s) are under WCAG AA 4.5:1.`);
  process.exit(1);
}
