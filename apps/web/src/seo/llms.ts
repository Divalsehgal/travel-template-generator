import { SITE_FAQ } from './faq';
import { SECTIONS } from './sitemap';
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from './site';

/** A short map of the site for AI agents (llms.txt). */
export function llmsTxt(): string {
  const links = Object.values(SECTIONS)
    .flat()
    .map((e) => `- [${e.title}](${absoluteUrl(e.path)})`);
  return [`# ${SITE_NAME}`, '', `> ${SITE_DESCRIPTION}`, '', '## Pages', ...links, ''].join('\n');
}

/** The same map with the full text of the FAQ (llms-full.txt). */
export function llmsFullTxt(): string {
  const faq = SITE_FAQ.flatMap((f) => [`### ${f.q}`, f.a, '']);
  return [llmsTxt(), '## Frequently asked questions', '', ...faq].join('\n');
}
