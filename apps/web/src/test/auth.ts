import { vi } from 'vitest';

/** What useAuth() returns in a test. Change the fields to change who is signed in. */
export const auth = {
  user: { uid: 'u1' } as { uid: string } | null,
  loading: false,
  error: null as Error | null,
  signInWithGoogle: vi.fn(),
  signOut: vi.fn(),
};

export const resetAuth = () => {
  auth.user = { uid: 'u1' };
  auth.loading = false;
  auth.error = null;
  auth.signInWithGoogle.mockReset();
  auth.signOut.mockReset();
};
