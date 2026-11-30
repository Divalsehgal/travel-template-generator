import { saveSubscription } from '@/lib/server/admin';
import { fromEvent, validSignature } from '@/lib/server/razorpay';

/** Razorpay tells us a payment or plan change happened. Nothing is trusted unless the signature checks out. */
export async function POST(req: Request) {
  const raw = await req.text(); // the signature covers the exact bytes, so read the body once as text
  if (!validSignature(raw, req.headers.get('x-razorpay-signature'), process.env.RAZORPAY_WEBHOOK_SECRET)) {
    return Response.json({ error: 'Bad signature' }, { status: 401 });
  }
  const parsed = fromEvent(JSON.parse(raw));
  if (parsed) await saveSubscription(parsed.uid, parsed.sub);
  return Response.json({ ok: true });
}
