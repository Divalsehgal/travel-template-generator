import { beforeEach, describe, expect, it, vi } from 'vitest';

const app = vi.hoisted(() => ({ getApps: vi.fn(), getApp: vi.fn(), initializeApp: vi.fn() }));
vi.mock('firebase/app', () => app);
vi.mock('firebase/auth', () => ({ getAuth: (a: unknown) => ({ auth: a }), GoogleAuthProvider: class GoogleAuthProvider {} }));
vi.mock('firebase/firestore', () => ({ getFirestore: (a: unknown) => ({ db: a }) }));

describe('firebase config', () => {
  beforeEach(() => {
    vi.resetModules();
    for (const spy of Object.values(app)) spy.mockReset();
  });

  it('starts Firebase once, from the NEXT_PUBLIC_ settings', async () => {
    vi.stubEnv('NEXT_PUBLIC_FIREBASE_PROJECT_ID', 'demo-project');
    app.getApps.mockReturnValue([]);
    app.initializeApp.mockReturnValue('new-app');
    const config = await import('./firebase');
    expect(app.initializeApp).toHaveBeenCalledWith(expect.objectContaining({ projectId: 'demo-project' }));
    expect(config.default).toBe('new-app');
    expect(config.auth).toEqual({ auth: 'new-app' });
    expect(config.db).toEqual({ db: 'new-app' });
    expect(config.googleProvider).toBeDefined();
    vi.unstubAllEnvs();
  });

  it('reuses the app that is already running, so hot reloads do not start a second one', async () => {
    app.getApps.mockReturnValue(['existing']);
    app.getApp.mockReturnValue('existing-app');
    const config = await import('./firebase');
    expect(app.initializeApp).not.toHaveBeenCalled();
    expect(config.default).toBe('existing-app');
  });
});
