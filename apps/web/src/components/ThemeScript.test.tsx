import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { THEME_KEY } from '@/lib/theme';
import { ThemeScript } from './ThemeScript';

describe('ThemeScript', () => {
  it('reads the stored theme before paint, and only accepts a known one', () => {
    const { container } = render(<ThemeScript />);
    const code = container.querySelector('script')?.innerHTML ?? '';
    expect(code).toContain(`localStorage.getItem('${THEME_KEY}')`);
    expect(code).toContain("t==='light'||t==='dark'");
  });

  it('applies a stored dark theme and ignores junk', () => {
    const { container } = render(<ThemeScript />);
    const code = container.querySelector('script')?.innerHTML ?? '';
    localStorage.setItem(THEME_KEY, 'dark');
    new Function(code)();
    expect(document.documentElement.dataset.theme).toBe('dark');
    delete document.documentElement.dataset.theme;
    localStorage.setItem(THEME_KEY, 'neon');
    new Function(code)();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });
});
