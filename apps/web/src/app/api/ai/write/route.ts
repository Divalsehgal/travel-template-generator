import { addsNumbers, AI_FIELDS, AI_INPUT, aiDay, aiPrompt, cleanAiText, type AiField } from '@parao/quote';
import { aiCreditsLeft, refundAiCredit, spendAiCredit, verifyToken } from '@/lib/server/admin';
import { aiConfigured, runWorkersAi } from '@/lib/server/workersAi';

const json = (body: unknown, status = 200) => Response.json(body, { status });

/** The signed-in uid, or null for a missing or bad token. */
function who(req: Request): Promise<string | null> {
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
  return token ? verifyToken(token).catch(() => null) : Promise.resolve(null);
}

interface Body {
  field: AiField;
  text: string;
  context?: { trip?: string; location?: string };
}

/** Only known fields, and text the limits allow: anything else never reaches the model or the counter. */
function parse(raw: unknown): Body | null {
  const b = raw as Partial<Body> | null;
  if (!b || typeof b.text !== 'string' || !Object.hasOwn(AI_FIELDS, String(b.field))) return null;
  const length = b.text.trim().length;
  if (length < AI_INPUT.min || length > AI_INPUT.max) return null;
  const c = b.context ?? {};
  return {
    field: b.field as AiField,
    text: b.text.trim(),
    context: { trip: String(c.trip ?? '').slice(0, 120), location: String(c.location ?? '').slice(0, 120) },
  };
}

/** Whether Write with AI is on, and how many rewrites the signed-in user has left today. */
export async function GET(req: Request) {
  if (!aiConfigured()) return json({ enabled: false });
  const uid = await who(req);
  if (!uid) return json({ error: 'Sign in first' }, 401);
  return json({ enabled: true, ...(await aiCreditsLeft(uid, aiDay(new Date()))) });
}

/** Turns a few words into guest-ready text, one daily credit at a time. A failed answer gives the credit back. */
export async function POST(req: Request) {
  if (!aiConfigured()) return json({ error: 'Write with AI is not set up' }, 503);
  const uid = await who(req);
  if (!uid) return json({ error: 'Sign in first' }, 401);
  const body = parse(await req.json().catch(() => null));
  if (!body) return json({ error: 'Write a few words first' }, 400);

  const day = aiDay(new Date());
  const credit = await spendAiCredit(uid, day);
  if (!credit.ok) return json({ error: 'No rewrites left today', left: 0 }, 429);
  try {
    const text = cleanAiText(body.field, await runWorkersAi(aiPrompt(body.field, body.text, body.context)));
    if (!text) throw new Error('empty answer');
    // A number the agent never wrote is an invented fact: better no text than a promise they cannot keep
    if (addsNumbers(`${body.text} ${body.context?.trip} ${body.context?.location}`, text)) throw new Error('invented a number');
    return json({ text, left: credit.left });
  } catch {
    return json({ error: 'Could not write that just now', left: await refundAiCredit(uid, day) }, 502);
  }
}
