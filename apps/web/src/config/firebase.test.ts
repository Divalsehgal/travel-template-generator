import { afterEach, describe, expect, it, vi } from 'vitest';

const connectAuthEmulator = vi.fn();
const connectFirestoreEmulator = vi.fn();
const apps: object[] = [];
const getApp = vi.fn(() => apps[0]);
vi.mock('firebase/app', () => ({ getApps: () => apps, getApp, initializeApp: () => ({}) }));
vi.mock('firebase/auth', () => ({ getAuth: () => 'auth', GoogleAuthProvider: class {}, connectAuthEmulator }));
vi.mock('firebase/firestore', () => ({ getFirestore: () => 'db', connectFirestoreEmulator }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
  vi.clearAllMocks();
  apps.length = 0;
});

describe('firebase config', () => {
  it('talks to the real project by default', async () => {
    await import('./firebase');
    expect(connectAuthEmulator).not.toHaveBeenCalled();
    expect(connectFirestoreEmulator).not.toHaveBeenCalled();
  });

  it('reuses the app when one is already running, as after a hot reload', async () => {
    apps.push({ name: 'existing' });
    await import('./firebase');
    expect(getApp).toHaveBeenCalled();
  });

  it('talks to the local emulators when the e2e build asks for them', async () => {
    vi.stubEnv('NEXT_PUBLIC_FIREBASE_EMULATORS', '1');
    await import('./firebase');
    expect(connectAuthEmulator).toHaveBeenCalledWith('auth', 'http://127.0.0.1:9099', { disableWarnings: true });
    expect(connectFirestoreEmulator).toHaveBeenCalledWith('db', '127.0.0.1', 8080);
  });
});
