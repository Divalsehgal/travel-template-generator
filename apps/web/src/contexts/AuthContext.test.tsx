import { act, render, renderHook, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '@/hooks/useAuth';
import { docSnap, fs, missingSnap, resetFirestore } from '@/test/firestore';
import { AuthProvider } from './AuthContext';

const firebaseAuth = vi.hoisted(() => ({ onAuthStateChanged: vi.fn(), signInWithPopup: vi.fn(), signOut: vi.fn() }));
vi.mock('firebase/auth', () => firebaseAuth);
vi.mock('firebase/firestore', async () => (await import('@/test/firestore')).firestoreMock());
vi.mock('@/config/firebase', () => ({ auth: { name: 'auth' }, db: {}, googleProvider: { name: 'google' } }));

type Listener = (user: unknown) => Promise<void>;
let listener: Listener = async () => undefined;
const unsubscribe = vi.fn();

const person = { uid: 'u1', email: 'a@b.co', displayName: 'Aarav', photoURL: null };
const setup = () => renderHook(() => useAuth(), { wrapper: AuthProvider });

describe('AuthProvider', () => {
  beforeEach(() => {
    resetFirestore();
    unsubscribe.mockReset();
    for (const spy of Object.values(firebaseAuth)) spy.mockReset();
    firebaseAuth.onAuthStateChanged.mockImplementation((_auth: unknown, cb: Listener) => {
      listener = cb;
      return unsubscribe;
    });
    fs.setDoc.mockResolvedValue(undefined);
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('is loading until Firebase says who is signed in', () => {
    const { result } = setup();
    expect(result.current).toMatchObject({ user: null, loading: true, error: null });
  });

  it('settles with no user when nobody is signed in', async () => {
    const { result } = setup();
    await act(() => listener(null));
    expect(result.current).toMatchObject({ user: null, loading: false });
    expect(fs.setDoc).not.toHaveBeenCalled();
  });

  it('keeps a profile for a new user, with a creation date and last login', async () => {
    fs.getDoc.mockResolvedValue(missingSnap);
    const { result } = setup();
    await act(() => listener(person));
    expect(result.current.user).toBe(person);
    const [ref, profile, options] = fs.setDoc.mock.lastCall as [unknown, Record<string, unknown>, unknown];
    expect(ref).toEqual({ path: 'users/u1' });
    expect(profile).toMatchObject({ uid: 'u1', email: 'a@b.co', displayName: 'Aarav' });
    expect(typeof profile.createdAt).toBe('string');
    expect(options).toEqual({ merge: true });
  });

  it('keeps the original creation date for a returning user', async () => {
    fs.getDoc.mockResolvedValue(docSnap('u1', { createdAt: '2026-01-01T00:00:00.000Z' }));
    setup();
    await act(() => listener(person));
    expect(fs.setDoc.mock.lastCall?.[1]).toMatchObject({ createdAt: '2026-01-01T00:00:00.000Z' });
  });

  it('still lets the user in when saving the profile fails', async () => {
    fs.getDoc.mockRejectedValue(new Error('offline'));
    const { result } = setup();
    await act(() => listener(person));
    expect(result.current).toMatchObject({ user: person, loading: false });
    expect(console.error).toHaveBeenCalled();
  });

  it('stops listening when it goes away', () => {
    setup().unmount();
    expect(unsubscribe).toHaveBeenCalled();
  });

  it('signs in with the Google popup', async () => {
    firebaseAuth.signInWithPopup.mockResolvedValue(undefined);
    const { result } = setup();
    await act(() => result.current.signInWithGoogle());
    expect(firebaseAuth.signInWithPopup).toHaveBeenCalledWith({ name: 'auth' }, { name: 'google' });
    expect(result.current.error).toBeNull();
    expect(result.current.loading).toBe(false);
  });

  it('keeps the error when sign-in fails, and passes it on', async () => {
    firebaseAuth.signInWithPopup.mockRejectedValue(new Error('popup closed'));
    const { result } = setup();
    await act(async () => {
      await expect(result.current.signInWithGoogle()).rejects.toThrow('popup closed');
    });
    expect(result.current.error?.message).toBe('popup closed');
    expect(result.current.loading).toBe(false);
  });

  it('describes a failure that is not an Error', async () => {
    firebaseAuth.signInWithPopup.mockRejectedValue('weird');
    const { result } = setup();
    await act(async () => {
      await expect(result.current.signInWithGoogle()).rejects.toThrow('Failed to sign in');
    });
  });

  it('signs out', async () => {
    firebaseAuth.signOut.mockResolvedValue(undefined);
    const { result } = setup();
    await act(() => result.current.signOut());
    expect(firebaseAuth.signOut).toHaveBeenCalledWith({ name: 'auth' });
  });

  it('keeps the error when signing out fails, and passes it on', async () => {
    firebaseAuth.signOut.mockRejectedValueOnce(new Error('offline'));
    const { result } = setup();
    await act(async () => {
      await expect(result.current.signOut()).rejects.toThrow('offline');
    });
    await waitFor(() => expect(result.current.error?.message).toBe('offline'));
    firebaseAuth.signOut.mockRejectedValueOnce('weird');
    await act(async () => {
      await expect(result.current.signOut()).rejects.toThrow('Failed to sign out');
    });
  });

  it('is an error to read the session outside a provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const Probe = () => {
      useAuth();
      return <p>never</p>;
    };
    expect(() => render(<Probe />)).toThrow('useAuth must be used within an AuthProvider');
    expect(screen.queryByText('never')).not.toBeInTheDocument();
  });
});
