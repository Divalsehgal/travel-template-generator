import type { MetadataRoute } from 'next';

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export default function robots(): MetadataRoute.Robots {
  // Customer quote links and the signed-in app are private; only the marketing pages are for search.
  return { rules: { userAgent: '*', allow: '/', disallow: ['/packages', '/quotes', '/settings', '/q/', '/styleguide'] }, sitemap: `${SITE}/sitemap.xml` };
}
