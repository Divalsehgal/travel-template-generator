// What "Write with AI" and recent values may do, as plain rules both the server route and the screens read.
import { lines } from '../format/format';

export type AiKind = 'paragraph' | 'list';
export type AiField = 'dayDetails' | 'inclusions' | 'exclusions' | 'terms';

/** A paragraph's size is in characters, a list's in lines. The model aims for about three quarters of it. */
export const AI_FIELDS: Record<AiField, { kind: AiKind; max: number }> = {
  dayDetails: { kind: 'paragraph', max: 400 },
  inclusions: { kind: 'list', max: 8 },
  exclusions: { kind: 'list', max: 8 },
  terms: { kind: 'list', max: 8 },
};

export const AI_LIMITS = { free: 10, pro: 100 };
export const AI_INPUT = { min: 3, max: 500 };

const indiaDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' });
/** The day a rewrite counts against, so the daily limit resets at midnight in India. */
export const aiDay = (now: Date): string => indiaDate.format(now);

const RULES = [
  'You write copy for an Indian tour operator. Their customer reads it in a trip quote.',
  'Use only the facts in the input. Never add places, hotels, times, prices, distances, meals or activities that are not there.',
  'Fix spelling and expand abbreviations. Plain, warm English. No hype words, no exclamation marks, no emoji.',
  'Answer with the text only, no introduction.',
].join(' ');

const SHAPE: Record<AiKind, (max: number) => string> = {
  paragraph: (max) => `Write 2 to 4 sentences in the second person ("you"), about ${Math.round(max * 0.75)} characters.`,
  list: (max) => `Write one item per line, with no bullets or numbering, at most ${max} lines. Only reword and split what was given.`,
};

export function aiPrompt(field: AiField, text: string, context: { trip?: string; location?: string } = {}) {
  const { kind, max } = AI_FIELDS[field];
  const known = [context.trip && `trip: ${context.trip}`, context.location && `location: ${context.location}`].filter(Boolean).join(', ');
  return {
    system: `${RULES} ${SHAPE[kind](max)}`,
    user: known ? `${text}\n\nContext, not facts to add: ${known}` : text,
  };
}

const MARKER = /^(?:[-*•]|\d+[.)])\s+/g;
// Not the plain apostrophe: "Guides' fees" ends in one
const QUOTE = /["“”]/;
const EMPHASIS = /\*\*|__/g;
/** One row as plain text: no list marker, no markdown emphasis. */
const plain = (row: string) => row.replaceAll(MARKER, '').replaceAll(EMPHASIS, '');
/** Drops quote marks around the text. A loop, not a trailing regex, so a long run of quotes can not make it slow. */
function unquote(text: string): string {
  let start = 0;
  let end = text.length;
  while (start < end && QUOTE.test(text.charAt(start))) start++;
  while (end > start && QUOTE.test(text.charAt(end - 1))) end--;
  return text.slice(start, end);
}

/** The model's answer, made safe to drop into the field: no preamble, quotes or markers, and no longer than the field. */
export function cleanAiText(field: AiField, raw: string): string {
  const { kind, max } = AI_FIELDS[field];
  let rows = lines(raw);
  if (rows.length > 1 && rows[0]?.endsWith(':')) rows = rows.slice(1); // "Here is your paragraph:"
  if (kind === 'list')
    return rows
      .map((r) => unquote(plain(r)).trim())
      .filter(Boolean)
      .slice(0, max)
      .join('\n');
  const text = unquote(rows.map(plain).join(' ')).trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return /^[\s\S]*[.!?](?=\s|$)/.exec(cut)?.[0] ?? cut; // up to the last whole sentence, if there is one
}

export type RecentField = 'location' | 'duration' | 'inclusions' | 'exclusions' | 'terms';
export type Recents = Partial<Record<RecentField, string[]>>;
const RECENT_MAX = 8;

/** Newest first, one of each ignoring case, at most 8: like recent searches. */
export function pushRecents(list: string[] | undefined, values: (string | undefined)[]): string[] {
  const fresh = values.map((v) => v?.trim() ?? '').filter(Boolean); // an empty or missing value is not worth suggesting
  const seen = new Set<string>();
  return [...fresh.reverse(), ...(list ?? [])]
    .filter((v) => {
      const key = v.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, RECENT_MAX);
}

const numbers = (text: string) => text.match(/\d+/g) ?? [];
/** True when the answer has a number the agent never wrote: an invented time, price or distance, the spec's worst failure. */
export function addsNumbers(source: string, output: string): boolean {
  const known = new Set(numbers(source));
  return numbers(output).some((n) => !known.has(n));
}
