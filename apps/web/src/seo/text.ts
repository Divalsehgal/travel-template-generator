export function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

/** `[label](url)` becomes `label`. Scans with indexOf rather than a regex, which could backtrack on crafted input. */
function stripLinks(value: string): string {
  let out = '';
  let i = 0;
  while (i < value.length) {
    const open = value.indexOf('[', i);
    if (open === -1) return out + value.slice(i);
    const close = value.indexOf(']', open);
    const end = close === -1 || value[close + 1] !== '(' ? -1 : value.indexOf(')', close + 2);
    if (end === -1) {
      out += value.slice(i, open + 1);
      i = open + 1;
    } else {
      out += value.slice(i, open) + value.slice(open + 1, close);
      i = end + 1;
    }
  }
  return out;
}

/** Plain text from light Markdown: links keep their label, emphasis and code marks go. */
export function stripMarkdown(value: string): string {
  return stripLinks(value)
    .replaceAll(/[*_`#>]/g, '')
    .replaceAll(/\s+/g, ' ')
    .trim();
}

/** Cuts at a word boundary and adds an ellipsis only when something was removed. */
export function truncate(value: string, max: number): string {
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trimEnd() + '…';
}
