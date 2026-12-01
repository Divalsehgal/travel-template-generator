import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, type Transaction } from 'firebase-admin/firestore';
import { AI_LIMITS, isPro, type Subscription } from '@parao/quote';

// Server only. The service account is a JSON string in an environment variable, never in the repo.
const app = () => getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT ?? '{}')) });

/** The uid a Firebase ID token belongs to. Throws when the token is missing, expired or forged. */
export const verifyToken = async (token: string): Promise<string> => (await getAuth(app()).verifyIdToken(token)).uid;

export const saveSubscription = (uid: string, sub: Subscription & { razorpayId: string }) =>
  getFirestore(app())
    .doc(`subscriptions/${uid}`)
    .set(JSON.parse(JSON.stringify(sub)));

/** Today's AI use for one account: its usage document, how many it has used today and its daily limit. */
async function credits(tx: Transaction, uid: string, day: string) {
  const db = getFirestore(app());
  const ref = db.doc(`usage/${uid}`);
  const [usage, sub] = await Promise.all([tx.get(ref), tx.get(db.doc(`subscriptions/${uid}`))]);
  const stored = usage.data() as { day: string; count: number } | undefined;
  const used = stored?.day === day ? stored.count : 0; // a new day starts at zero
  const limit = isPro((sub.data() as Subscription | undefined) ?? null, new Date()) ? AI_LIMITS.pro : AI_LIMITS.free;
  return { ref, used, limit };
}

/** Uses one of today's rewrites, in a transaction so two quick clicks can not both slip under the limit. */
export const spendAiCredit = (uid: string, day: string): Promise<{ ok: boolean; left: number }> =>
  getFirestore(app()).runTransaction(async (tx) => {
    const { ref, used, limit } = await credits(tx, uid, day);
    if (used >= limit) return { ok: false, left: 0 };
    tx.set(ref, { day, count: used + 1 });
    return { ok: true, left: limit - used - 1 };
  });

/** Gives back a rewrite the model failed to deliver. Only today's count, and never below zero. Returns what is left. */
export const refundAiCredit = (uid: string, day: string): Promise<number> =>
  getFirestore(app()).runTransaction(async (tx) => {
    const { ref, used, limit } = await credits(tx, uid, day);
    if (used > 0) tx.set(ref, { day, count: used - 1 });
    return limit - Math.max(used - 1, 0);
  });

/** What is left today, and the daily limit, which tells the screen whether the account is on Pro. */
export const aiCreditsLeft = (uid: string, day: string): Promise<{ left: number; limit: number }> =>
  getFirestore(app()).runTransaction(async (tx) => {
    const { used, limit } = await credits(tx, uid, day);
    return { left: limit - used, limit };
  });
