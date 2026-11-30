import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Subscription } from '@parao/quote';

const STATUSES: Subscription['status'][] = ['created', 'authenticated', 'active', 'pending', 'halted', 'cancelled', 'completed', 'paused', 'expired'];

/** Starts a monthly subscription and returns Razorpay's hosted page where the customer pays. */
export async function createSubscription(uid: string): Promise<string> {
  const { RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret, RAZORPAY_PLAN_ID: plan } = process.env;
  const res = await fetch('https://api.razorpay.com/v1/subscriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64') },
    // 120 monthly cycles is Razorpay's way of saying "until cancelled"; the uid ties the payment back to the account
    body: JSON.stringify({ plan_id: plan, total_count: 120, customer_notify: 1, notes: { uid } }),
  });
  if (!res.ok) throw new Error(`Razorpay refused the subscription (${res.status})`);
  return ((await res.json()) as { short_url: string }).short_url;
}

/** Whether the body really came from Razorpay: its HMAC-SHA256 of the raw body with the webhook secret. */
export function validSignature(rawBody: string, signature: string | null, secret: string | undefined): boolean {
  if (!signature || !secret) return false;
  const expected = Buffer.from(createHmac('sha256', secret).update(rawBody).digest('hex'));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

interface Entity {
  id?: string;
  status?: string;
  current_end?: number | null;
  notes?: { uid?: string } | unknown[];
}

/** Reads a subscription event. Returns null for anything that is not about one of our accounts. */
export function fromEvent(body: { event?: string; payload?: { subscription?: { entity?: Entity } } }) {
  const e = body.payload?.subscription?.entity;
  const uid = e?.notes && !Array.isArray(e.notes) ? e.notes.uid : undefined;
  if (!body.event?.startsWith('subscription.') || !e?.id || !uid || !STATUSES.includes(e.status as Subscription['status'])) return null;
  return { uid, sub: { status: e.status as Subscription['status'], currentEnd: e.current_end ?? undefined, razorpayId: e.id } };
}
