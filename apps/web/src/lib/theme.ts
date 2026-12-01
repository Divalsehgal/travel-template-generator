export const THEME_KEY = 'parao-theme';
export type Theme = 'light' | 'dark';
/** What the person picked: a fixed theme, or follow the system */
export type ThemeChoice = Theme | 'system';

/** The theme in force: the chosen one, else whatever the system prefers. */
export function currentTheme(): Theme {
  const chosen = storedTheme();
  if (chosen !== 'system') return chosen;
  return globalThis.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** The choice on the page right now, as ThemeScript or chooseTheme set it. */
export function storedTheme(): ThemeChoice {
  const chosen = document.documentElement.dataset.theme;
  return chosen === 'light' || chosen === 'dark' ? chosen : 'system';
}

export function chooseTheme(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === 'system') delete root.dataset.theme;
  else root.dataset.theme = choice;
  try {
    if (choice === 'system') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, choice);
  } catch {
    // Private mode can refuse storage; the theme still applies for this visit
  }
}

/** Calls back when the theme changes: a choice made here, or the system switching while nothing is chosen. */
export function subscribeTheme(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  const media = globalThis.matchMedia('(prefers-color-scheme: dark)');
  media.addEventListener('change', onChange);
  return () => {
    observer.disconnect();
    media.removeEventListener('change', onChange);
  };
}
