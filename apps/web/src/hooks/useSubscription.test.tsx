import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useSubscription } from './useSubscription';

const getDoc = vi.fn();
const auth = { user: { uid: 'u1' } as { uid: string } | null };
vi.mock('firebase/firestore', () => ({ doc: (_d: unknown, ...p: string[]) => p.join('/'), getDoc: (p: string) => getDoc(p) }));
vi.mock('../config/firebase', () => ({ db: {} }));
vi.mock('./useAuth', () => ({ useAuth: () => auth }));

beforeEach(() => {
  getDoc.mockReset();
  auth.user = { uid: 'u1' };
});

describe('useSubscription', () => {
  it('reads the plan the server recorded for this account', async () => {
    getDoc.mockResolvedValue({ exists: () => true, data: () => ({ status: 'active' }) });
    const { result } = renderHook(() => useSubscription());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(getDoc).toHaveBeenCalledWith('subscriptions/u1');
    expect(result.current.sub).toEqual({ status: 'active' });
  });

  it('is null when the account never subscribed', async () => {
    getDoc.mockResolvedValue({ exists: () => false });
    const { result } = renderHook(() => useSubscription());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.sub).toBeNull();
  });

  it('falls back to free when the read fails', async () => {
    getDoc.mockRejectedValue(new Error('offline'));
    const { result } = renderHook(() => useSubscription());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.sub).toBeNull();
  });

  it('does not read without a user, or after unmounting', async () => {
    auth.user = null;
    renderHook(() => useSubscription());
    expect(getDoc).not.toHaveBeenCalled();
    auth.user = { uid: 'u1' };
    let resolve!: (v: unknown) => void;
    getDoc.mockReturnValue(new Promise((r) => (resolve = r)));
    const { unmount, result } = renderHook(() => useSubscription());
    unmount();
    resolve({ exists: () => true, data: () => ({ status: 'active' }) });
    await Promise.resolve();
    expect(result.current.sub).toBeNull();
  });

  it('ignores a failed read after unmounting', async () => {
    let reject!: (e: Error) => void;
    getDoc.mockReturnValue(new Promise((_r, rj) => (reject = rj)));
    const { unmount } = renderHook(() => useSubscription());
    unmount();
    reject(new Error('late'));
    await Promise.resolve();
    expect(getDoc).toHaveBeenCalledTimes(1);
  });
});
