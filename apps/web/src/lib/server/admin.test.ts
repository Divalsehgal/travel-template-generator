import { beforeEach, describe, expect, it, vi } from 'vitest';
import { aiCreditsLeft, refundAiCredit, saveSubscription, spendAiCredit, verifyToken } from './admin';

const set = vi.fn();
const verifyIdToken = vi.fn();
const initializeApp = vi.fn(() => ({}));
let apps: unknown[] = [];

vi.mock('firebase-admin/app', () => ({ cert: (x: unknown) => x, getApps: () => apps, initializeApp: (...a: []) => initializeApp(...a) }));
vi.mock('firebase-admin/auth', () => ({ getAuth: () => ({ verifyIdToken }) }));
// An in-memory Firestore whose transactions run one after another, as the real one guarantees for a document
const store = new Map<string, unknown>();
let queue: Promise<unknown> = Promise.resolve();
const tx = {
  get: async (ref: { path: string }) => ({ exists: store.has(ref.path), data: () => store.get(ref.path) }),
  set: (ref: { path: string }, d: unknown) => store.set(ref.path, d),
};
const db = {
  doc: (path: string) => ({ path, set: (d: unknown) => set(path, d) }),
  runTransaction: (run: (t: typeof tx) => Promise<unknown>) => {
    const done = queue.then(() => run(tx));
    queue = done.catch(() => undefined);
    return done;
  },
};
vi.mock('firebase-admin/firestore', () => ({ getFirestore: () => db }));

beforeEach(() => {
  vi.clearAllMocks();
  apps = [];
  store.clear();
});

describe('admin', () => {
  it('starts the app once from the service account, then reuses it', async () => {
    vi.stubEnv('FIREBASE_SERVICE_ACCOUNT', '{"project_id":"p"}');
    verifyIdToken.mockResolvedValue({ uid: 'u1' });
    await expect(verifyToken('tok')).resolves.toBe('u1');
    apps = [{}];
    await verifyToken('tok');
    expect(initializeApp).toHaveBeenCalledTimes(1);
  });

  it('starts with empty credentials when none are set', async () => {
    vi.unstubAllEnvs();
    verifyIdToken.mockResolvedValue({ uid: 'u1' });
    await verifyToken('tok');
    expect(initializeApp).toHaveBeenCalledWith({ credential: {} });
  });

  it('writes the plan under the account, dropping undefined fields', async () => {
    await saveSubscription('u1', { status: 'active', currentEnd: undefined, razorpayId: 'sub_1' });
    expect(set).toHaveBeenCalledWith('subscriptions/u1', { status: 'active', razorpayId: 'sub_1' });
  });
});

describe('AI credits', () => {
  const DAY = '2026-12-01';

  it('allows 10 a day on free and 100 on Pro', async () => {
    store.set('usage/u1', { day: DAY, count: 9 });
    await expect(spendAiCredit('u1', DAY)).resolves.toEqual({ ok: true, left: 0 });
    await expect(spendAiCredit('u1', DAY)).resolves.toEqual({ ok: false, left: 0 });
    store.set('subscriptions/u1', { status: 'active' });
    await expect(spendAiCredit('u1', DAY)).resolves.toEqual({ ok: true, left: 89 });
  });

  it('starts at the full allowance for a new account', async () => {
    await expect(aiCreditsLeft('u2', DAY)).resolves.toEqual({ left: 10, limit: 10 });
    await expect(spendAiCredit('u2', DAY)).resolves.toEqual({ ok: true, left: 9 });
    expect(store.get('usage/u2')).toEqual({ day: DAY, count: 1 });
  });

  it('starts a new day', async () => {
    store.set('usage/u1', { day: '2026-11-30', count: 10 });
    await expect(spendAiCredit('u1', DAY)).resolves.toEqual({ ok: true, left: 9 });
    expect(store.get('usage/u1')).toEqual({ day: DAY, count: 1 });
  });

  it('never goes over the limit when two requests race', async () => {
    store.set('usage/u1', { day: DAY, count: 9 });
    const results = await Promise.all([spendAiCredit('u1', DAY), spendAiCredit('u1', DAY)]);
    expect(results.filter((r) => r.ok)).toHaveLength(1);
    expect(store.get('usage/u1')).toEqual({ day: DAY, count: 10 });
  });

  it('refunds only the same day, never below zero', async () => {
    store.set('usage/u1', { day: DAY, count: 3 });
    await expect(refundAiCredit('u1', DAY)).resolves.toBe(8);
    store.set('usage/u1', { day: '2026-11-30', count: 3 });
    await expect(refundAiCredit('u1', DAY)).resolves.toBe(10);
    expect(store.get('usage/u1')).toEqual({ day: '2026-11-30', count: 3 });
    await expect(aiCreditsLeft('u1', DAY)).resolves.toEqual({ left: 10, limit: 10 });
  });
});
