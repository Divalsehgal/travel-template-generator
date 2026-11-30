export const SITE_NAME = 'Parao';
export const SITE_ALT_NAMES = ['Parao quotes'];
export const AUTHOR = 'Parao';
export const SITE_DESCRIPTION =
  'Make a proper trip quote in about a minute: day-by-day itinerary, price with GST and advance, terms, and a link your customer can accept. Built for tour operators and trek organisers.';

/** Always ends with a slash, so paths can be joined without checking. */
export const SITE_URL = (() => {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  return raw.endsWith('/') ? raw : raw + '/';
})();

/** The picture shown when a link is shared. Served from a fixed, absolute address by app/og.png/route.tsx. */
export const OG_IMAGE = { url: absoluteUrl('/og.png'), width: 1200, height: 630, alt: 'Parao: trip quotes, ready to send' };

/** Private or per-customer pages. They stay out of the sitemap and get a noindex tag. */
export const NOINDEX_ROUTES = ['/login', '/dashboard', '/packages', '/quotes', '/settings', '/billing', '/q', '/styleguide'];

/** A leading and a trailing slash (the site uses trailingSlash), except for files such as /sitemap.xml. */
export function normalizePath(path: string): string {
  const segments = path.split('/').filter(Boolean);
  if (segments.length === 0) return '/';
  // segments is not empty here, so the last one always exists
  const last = segments.at(-1) as string;
  return '/' + segments.join('/') + (last.includes('.') ? '' : '/');
}

export function absoluteUrl(path: string): string {
  return new URL(normalizePath(path).slice(1), SITE_URL).toString();
}

export function isNoindex(path: string): boolean {
  const normalized = normalizePath(path);
  return NOINDEX_ROUTES.some((route) => normalized === normalizePath(route) || normalized.startsWith(normalizePath(route)));
}
