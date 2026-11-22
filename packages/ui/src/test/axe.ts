import { configureAxe } from 'vitest-axe';

// jsdom can not compute colours, so the contrast rule is off here; the token check (check:contrast) covers it.
export const axe = configureAxe({ rules: { 'color-contrast': { enabled: false } } });
