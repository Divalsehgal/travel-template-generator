import { SITE_NAME, absoluteUrl, isNoindex } from './site';
import { stripMarkdown, truncate } from './text';

export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 160;

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  canonical: string;
  noindex: boolean;
}

/** Sentence-case title with the brand appended, shortened so the whole thing fits a search result. */
export function pageTitle(title: string): string {
  const suffix = ` | ${SITE_NAME}`;
  if (title.includes(SITE_NAME)) return truncate(title, TITLE_MAX);
  return truncate(title, TITLE_MAX - suffix.length) + suffix;
}

export const metaDescription = (text: string): string => truncate(stripMarkdown(text), DESCRIPTION_MAX);

export function pageMeta({ path, title, description }: { path: string; title: string; description: string }): PageMeta {
  return { path, title: pageTitle(title), description: metaDescription(description), canonical: absoluteUrl(path), noindex: isNoindex(path) };
}
