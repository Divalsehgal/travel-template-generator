// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { THEME_KEY, chooseTheme, currentTheme, storedTheme, subscribeTheme } from './theme';

const systemDark = (dark: boolean) => vi.stubGlobal('matchMedia', () => ({ matches: dark }));

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  localStorage.clear();
});
afterEach(() => vi.unstubAllGlobals());

describe('currentTheme', () => {
  it('is the chosen theme when there is one', () => {
    document.documentElement.dataset.theme = 'dark';
    expect(currentTheme()).toBe('dark');
  });
  it('follows the system when nothing is chosen', () => {
    systemDark(true);
    expect(currentTheme()).toBe('dark');
    systemDark(false);
    expect(currentTheme()).toBe('light');
  });
});

describe('chooseTheme', () => {
  it('applies the theme and remembers it', () => {
    chooseTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
  });
  it('still applies it when storage is refused', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    chooseTheme('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });
  it('goes back to following the system, forgetting the stored choice', () => {
    chooseTheme('dark');
    expect(storedTheme()).toBe('dark');
    chooseTheme('system');
    expect(document.documentElement.dataset.theme).toBeUndefined();
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
    expect(storedTheme()).toBe('system');
  });
});

describe('subscribeTheme', () => {
  it('calls back when the theme is chosen or the system changes, and stops after unsubscribing', async () => {
    const media = { matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() };
    vi.stubGlobal('matchMedia', () => media);
    const onChange = vi.fn();
    const stop = subscribeTheme(onChange);
    chooseTheme('dark');
    await Promise.resolve(); // the observer reports after the current task
    expect(onChange).toHaveBeenCalled();
    expect(media.addEventListener).toHaveBeenCalledWith('change', onChange);
    stop();
    expect(media.removeEventListener).toHaveBeenCalledWith('change', onChange);
    onChange.mockClear();
    chooseTheme('light');
    await Promise.resolve();
    expect(onChange).not.toHaveBeenCalled();
  });
});
