import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRecents } from './useRecents';

const getDoc = vi.fn();
const setDoc = vi.fn();
const auth = { user: { uid: 'u1' } as { uid: string } | null };
vi.mock('firebase/firestore', () => ({
  doc: (_d: unknown, ...p: string[]) => p.join('/'),
  getDoc: (p: string) => getDoc(p),
  setDoc: (...a: unknown[]) => setDoc(...a),
}));
vi.mock('../config/firebase', () => ({ db: {} }));
vi.mock('./useAuth', () => ({ useAuth: () => auth }));

beforeEach(() => {
  getDoc.mockReset().mockResolvedValue({ exists: () => true, data: () => ({ location: ['Leh'] }) });
  setDoc.mockReset().mockResolvedValue(undefined);
  auth.user = { uid: 'u1' };
});

describe('useRecents', () => {
  it('reads what this agent entered before', async () => {
    const { result } = renderHook(() => useRecents());
    await waitFor(() => expect(result.current.recents).toEqual({ location: ['Leh'] }));
    expect(getDoc).toHaveBeenCalledWith('users/u1/agency/recents');
  });

  it('starts empty for a new agent, or when the read fails, and reads nothing signed out', async () => {
    getDoc.mockResolvedValue({ exists: () => false });
    const fresh = renderHook(() => useRecents());
    await waitFor(() => expect(getDoc).toHaveBeenCalledOnce());
    expect(fresh.result.current.recents).toEqual({});
    getDoc.mockRejectedValue(new Error('offline'));
    const failed = renderHook(() => useRecents());
    await waitFor(() => expect(getDoc).toHaveBeenCalledTimes(2));
    expect(failed.result.current.recents).toEqual({});
    auth.user = null;
    renderHook(() => useRecents());
    expect(getDoc).toHaveBeenCalledTimes(2);
  });

  it('records newest first and merges into the saved list', async () => {
    const { result } = renderHook(() => useRecents());
    await waitFor(() => expect(result.current.recents.location).toEqual(['Leh']));
    await act(() => result.current.record({ location: ['Kaza'], terms: ['50% advance', ''] }));
    const next = { location: ['Kaza', 'Leh'], terms: ['50% advance'] };
    expect(setDoc).toHaveBeenCalledWith('users/u1/agency/recents', next, { merge: true });
    expect(result.current.recents).toEqual(next);
  });

  it('never stops a save: a failed write is swallowed and nothing changes', async () => {
    setDoc.mockRejectedValue(new Error('offline'));
    const { result } = renderHook(() => useRecents());
    await waitFor(() => expect(result.current.recents.location).toEqual(['Leh']));
    await act(() => result.current.record({ location: ['Kaza'] }));
    expect(result.current.recents).toEqual({ location: ['Leh'] });
  });

  it('does nothing when signed out', async () => {
    auth.user = null;
    const { result } = renderHook(() => useRecents());
    await act(() => result.current.record({ location: ['Kaza'] }));
    expect(setDoc).not.toHaveBeenCalled();
  });
});
