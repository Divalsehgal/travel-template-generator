import type { FaqItem } from './faq';
import type { PageMeta } from './meta';
import { AUTHOR, SITE_ALT_NAMES, SITE_DESCRIPTION, SITE_NAME, SITE_URL, absoluteUrl } from './site';

export type JsonLdNode = Record<string, unknown>;

const ORGANIZATION_ID = `${SITE_URL}#organization`;

/** Home page: the site and the organisation behind it. */
export function websiteJsonLd(): JsonLdNode[] {
  return [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}#website`,
      url: SITE_URL,
      name: SITE_NAME,
      alternateName: SITE_ALT_NAMES,
      description: SITE_DESCRIPTION,
      publisher: { '@id': ORGANIZATION_ID },
    },
    { '@type': 'Organization', '@id': ORGANIZATION_ID, name: AUTHOR, url: SITE_URL },
  ];
}

export function softwareJsonLd(): JsonLdNode {
  return {
    '@type': 'SoftwareApplication',
    name: SITE_NAME,
    applicationCategory: 'BusinessApplication',
    operatingSystem: 'Web',
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
  };
}

export function faqJsonLd(items: FaqItem[]): JsonLdNode {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function breadcrumbJsonLd(trail: { name: string; path: string }[]): JsonLdNode {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: absoluteUrl(t.path) })),
  };
}

export function webPageJsonLd(meta: PageMeta, dateModified?: string): JsonLdNode {
  return {
    '@type': 'WebPage',
    url: meta.canonical,
    name: meta.title,
    description: meta.description,
    isPartOf: { '@id': `${SITE_URL}#website` },
    ...(dateModified && { dateModified }),
  };
}

export const graph = (...nodes: (JsonLdNode | JsonLdNode[])[]): JsonLdNode => ({ '@context': 'https://schema.org', '@graph': nodes.flat() });

// Built from char codes: a literal backslash-u escape in source gets rewritten by formatters and linters, which silently undid this once.
const ESCAPED_LT = String.fromCodePoint(0x5c) + 'u003c';

/** Escapes `<` so text inside the data can never close the script tag it is placed in. */
export const serializeJsonLd = (data: JsonLdNode): string => JSON.stringify(data).replaceAll('<', ESCAPED_LT);
