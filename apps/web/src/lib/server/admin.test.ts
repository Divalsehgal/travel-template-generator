import { beforeEach, describe, expect, it, vi } from 'vitest';
import { saveSubscription, verifyToken } from './admin';

const set = vi.fn();
const verifyIdToken = vi.fn();
const initializeApp = vi.fn(() => ({}));
let apps: unknown[] = [];

vi.mock('firebase-admin/app', () => ({ cert: (x: unknown) => x, getApps: () => apps, initializeApp: (...a: []) => initializeApp(...a) }));
vi.mock('firebase-admin/auth', () => ({ getAuth: () => ({ verifyIdToken }) }));
vi.mock('firebase-admin/firestore', () => ({ getFirestore: () => ({ doc: (path: string) => ({ set: (d: unknown) => set(path, d) }) }) }));

beforeEach(() => {
  vi.clearAllMocks();
  apps = [];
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
