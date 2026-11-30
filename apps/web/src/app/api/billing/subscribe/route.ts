import { createSubscription } from '@/lib/server/razorpay';
import { verifyToken } from '@/lib/server/admin';

/** Signed-in user asks to go Pro: check who they are, then hand back the Razorpay page to pay on. */
export async function POST(req: Request) {
  const token = req.headers.get('authorization')?.replace(/^Bearer /, '');
  if (!token) return Response.json({ error: 'Sign in first' }, { status: 401 });
  try {
    const uid = await verifyToken(token);
    return Response.json({ url: await createSubscription(uid) });
  } catch {
    return Response.json({ error: 'Could not start the subscription' }, { status: 502 });
  }
}
