import type { Metadata } from 'next';
import { serializeJsonLd, type JsonLdNode } from './jsonld';
import type { PageMeta } from './meta';
import { OG_IMAGE, SITE_NAME } from './site';

/** The page's PageMeta as Next metadata: canonical, Open Graph, Twitter card and robots. */
export function toMetadata(meta: PageMeta): Metadata {
  return {
    title: { absolute: meta.title },
    description: meta.description,
    alternates: { canonical: meta.canonical },
    openGraph: { type: 'website', siteName: SITE_NAME, title: meta.title, description: meta.description, url: meta.canonical, images: [OG_IMAGE] },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description, images: [OG_IMAGE.url] },
    robots: meta.noindex ? { index: false, follow: false } : { index: true, follow: true },
  };
}

export function JsonLd({ data }: { data: JsonLdNode }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
