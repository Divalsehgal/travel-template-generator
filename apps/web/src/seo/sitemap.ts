import { gitDate } from './git';
import { NOINDEX_ROUTES, SITE_URL, absoluteUrl, isNoindex } from './site';
import { escapeHtml } from './text';

interface Entry {
  path: string;
  /** What llms.txt calls the page */
  title: string;
  /** The file whose last commit date becomes <lastmod> */
  source: string;
}

/** One file per section under /sitemaps/<name>.xml. Add a section here when the site grows one. */
export const SECTIONS: Record<string, Entry[]> = {
  pages: [
    { path: '/', title: 'Home', source: 'apps/web/src/app/(marketing)/page.tsx' },
    { path: '/pricing/', title: 'Pricing', source: 'apps/web/src/app/(marketing)/pricing/page.tsx' },
    { path: '/privacy/', title: 'Privacy policy', source: 'apps/web/src/app/(marketing)/privacy/page.tsx' },
    { path: '/terms/', title: 'Terms of use', source: 'apps/web/src/app/(marketing)/terms/page.tsx' },
    { path: '/refunds/', title: 'Refunds and cancellation', source: 'apps/web/src/app/(marketing)/refunds/page.tsx' },
    { path: '/contact/', title: 'Contact us', source: 'apps/web/src/app/(marketing)/contact/page.tsx' },
  ],
};

const XML = '<?xml version="1.0" encoding="UTF-8"?>\n';

export function sectionXml(name: string): string | null {
  const entries = SECTIONS[name]?.filter((e) => !isNoindex(e.path));
  if (!entries) return null;
  const urls = entries.map((e) => {
    const lastmod = gitDate(e.source);
    return `  <url><loc>${escapeHtml(absoluteUrl(e.path))}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
  });
  return `${XML}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}

export function sitemapIndexXml(): string {
  const items = Object.keys(SECTIONS).map((name) => `  <sitemap><loc>${escapeHtml(absoluteUrl(`/sitemaps/${name}.xml`))}</loc></sitemap>`);
  return `${XML}<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items.join('\n')}\n</sitemapindex>\n`;
}

export const prerenderPaths = (): string[] => Object.values(SECTIONS).flatMap((entries) => entries.map((e) => e.path));

export function robotsTxt(): string {
  const disallow = NOINDEX_ROUTES.map((r) => `Disallow: ${r}/`);
  return ['User-agent: *', 'Allow: /', ...disallow, '', `Sitemap: ${SITE_URL}sitemap.xml`, ''].join('\n');
}
