import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import type { Subscription } from '@parao/quote';

// Server only. The service account is a JSON string in an environment variable, never in the repo.
const app = () => getApps()[0] ?? initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT ?? '{}')) });

/** The uid a Firebase ID token belongs to. Throws when the token is missing, expired or forged. */
export const verifyToken = async (token: string): Promise<string> => (await getAuth(app()).verifyIdToken(token)).uid;

export const saveSubscription = (uid: string, sub: Subscription & { razorpayId: string }) =>
  getFirestore(app())
    .doc(`subscriptions/${uid}`)
    .set(JSON.parse(JSON.stringify(sub)));
