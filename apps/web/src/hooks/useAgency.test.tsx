import { DEFAULT_AGENCY } from '@parao/quote';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { auth, resetAuth } from '@/test/auth';
import { docSnap, fs, missingSnap, resetFirestore } from '@/test/firestore';
import { useAgency } from './useAgency';

vi.mock('firebase/firestore', async () => (await import('@/test/firestore')).firestoreMock());
vi.mock('@/config/firebase', () => ({ db: {} }));
vi.mock('./useAuth', async () => {
  const { auth } = await import('@/test/auth');
  return { useAuth: () => auth };
});

describe('useAgency', () => {
  beforeEach(() => {
    resetAuth();
    resetFirestore();
  });

  it('loads the saved agency over the defaults', async () => {
    fs.getDoc.mockResolvedValue(docSnap('profile', { name: 'Himalayan Trails', gstPct: 12 }));
    const { result } = renderHook(() => useAgency());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.exists).toBe(true);
    expect(result.current.agency).toEqual({ ...DEFAULT_AGENCY, name: 'Himalayan Trails', gstPct: 12 });
    expect(fs.getDoc).toHaveBeenCalledWith({ path: 'users/u1/agency/profile' });
  });

  it('falls back to the defaults when nothing is saved yet', async () => {
    fs.getDoc.mockResolvedValue(missingSnap);
    const { result } = renderHook(() => useAgency());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.exists).toBe(false);
    expect(result.current.agency).toEqual(DEFAULT_AGENCY);
  });

  it('reports a failed load, whatever was thrown', async () => {
    fs.getDoc.mockRejectedValueOnce(new Error('offline'));
    const first = renderHook(() => useAgency());
    await waitFor(() => expect(first.result.current.error?.message).toBe('offline'));
    fs.getDoc.mockRejectedValueOnce('a string');
    const second = renderHook(() => useAgency());
    await waitFor(() => expect(second.result.current.error?.message).toBe('Could not load agency'));
  });

  it('stays loading without a signed-in user, and does not ask Firestore', () => {
    auth.user = null;
    const { result } = renderHook(() => useAgency());
    expect(result.current.loading).toBe(true);
    expect(fs.getDoc).not.toHaveBeenCalled();
  });

  it('ignores a late answer after the component has gone', async () => {
    let resolve: (v: unknown) => void = () => undefined;
    fs.getDoc.mockReturnValue(new Promise((r) => (resolve = r)));
    const { unmount } = renderHook(() => useAgency());
    unmount();
    await act(async () => resolve(docSnap('profile', { name: 'late' })));
    expect(fs.getDoc).toHaveBeenCalledOnce();
  });

  it('saves without undefined fields, then reflects the new agency', async () => {
    fs.getDoc.mockResolvedValue(missingSnap);
    fs.setDoc.mockResolvedValue(undefined);
    const { result } = renderHook(() => useAgency());
    await waitFor(() => expect(result.current.loading).toBe(false));
    await act(() => result.current.save({ ...DEFAULT_AGENCY, name: 'New', logo: undefined }));
    expect(fs.setDoc).toHaveBeenCalledWith({ path: 'users/u1/agency/profile' }, expect.not.objectContaining({ logo: expect.anything() }));
    expect(result.current.agency.name).toBe('New');
    expect(result.current.exists).toBe(true);
  });

  it('refuses to save when signed out', async () => {
    auth.user = null;
    const { result } = renderHook(() => useAgency());
    await expect(result.current.save(DEFAULT_AGENCY)).rejects.toThrow('Must be logged in');
  });
});
