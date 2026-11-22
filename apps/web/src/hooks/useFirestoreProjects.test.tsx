import type { ProjectCreate } from '@parao/quote';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { auth, resetAuth } from '@/test/auth';
import { docSnap, fs, listSnap, missingSnap, resetFirestore, timestamp } from '@/test/firestore';
import { useProjects } from './useFirestoreProjects';

vi.mock('firebase/firestore', async () => (await import('@/test/firestore')).firestoreMock());
vi.mock('@/config/firebase', () => ({ db: {} }));
vi.mock('./useAuth', async () => {
  const { auth } = await import('@/test/auth');
  return { useAuth: () => auth };
});

const trip = (over: Partial<ProjectCreate> = {}): ProjectCreate => ({
  title: 'Triund',
  price: 6500,
  itinerary: [{ title: 'Day one' }],
  inclusions: [],
  ...over,
});
const loaded = () => {
  fs.getDocs.mockResolvedValue(
    listSnap([docSnap('p1', { title: 'Triund', createdAt: timestamp('2026-11-01T00:00:00.000Z'), updatedAt: '2026-11-02T00:00:00.000Z' })]),
  );
  return renderHook(() => useProjects());
};

describe('useProjects', () => {
  beforeEach(() => {
    resetAuth();
    resetFirestore();
  });

  it('lists packages newest first, turning timestamps into ISO strings', async () => {
    const { result } = loaded();
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(fs.getDocs).toHaveBeenCalledWith({ path: 'users/u1/projects' });
    expect(result.current.projects).toEqual([{ id: 'p1', title: 'Triund', createdAt: '2026-11-01T00:00:00.000Z', updatedAt: '2026-11-02T00:00:00.000Z' }]);
    expect(result.current.error).toBeNull();
  });

  it('reports a failed load, and can try again', async () => {
    fs.getDocs.mockRejectedValueOnce(new Error('offline'));
    const { result } = renderHook(() => useProjects());
    await waitFor(() => expect(result.current.error?.message).toBe('offline'));
    fs.getDocs.mockResolvedValue(listSnap([]));
    act(() => result.current.reload());
    expect(result.current.loading).toBe(true);
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
  });

  it('describes an unexpected failure plainly', async () => {
    fs.getDocs.mockRejectedValueOnce('nope');
    const { result } = renderHook(() => useProjects());
    await waitFor(() => expect(result.current.error?.message).toBe('Could not load packages'));
  });

  it('waits for a user before asking Firestore', () => {
    auth.user = null;
    const { result } = renderHook(() => useProjects());
    expect(result.current.loading).toBe(true);
    expect(fs.getDocs).not.toHaveBeenCalled();
  });

  it('ignores a late answer after unmount', async () => {
    let resolve: (v: unknown) => void = () => undefined;
    fs.getDocs.mockReturnValue(new Promise((r) => (resolve = r)));
    const { unmount } = renderHook(() => useProjects());
    unmount();
    await act(async () => resolve(listSnap([])));
    expect(fs.getDocs).toHaveBeenCalledOnce();
  });

  it('fetches one package, or null when it does not exist', async () => {
    const { result } = loaded();
    fs.getDoc.mockResolvedValueOnce(docSnap('p9', { title: 'Spiti' }));
    expect(await result.current.fetchProject('p9')).toMatchObject({ id: 'p9', title: 'Spiti' });
    fs.getDoc.mockResolvedValueOnce(missingSnap);
    expect(await result.current.fetchProject('nope')).toBeNull();
  });

  it('adds a package without undefined fields and shows it first', async () => {
    const { result } = loaded();
    await waitFor(() => expect(result.current.loading).toBe(false));
    fs.addDoc.mockResolvedValue({ id: 'new1' });
    let created;
    await act(async () => {
      created = await result.current.addProject(trip({ price: undefined, itinerary: [{ title: 'a', description: undefined }] }));
    });
    const [ref, body] = fs.addDoc.mock.lastCall as [unknown, Record<string, unknown>];
    expect(ref).toEqual({ path: 'users/u1/projects' });
    expect(body).not.toHaveProperty('price');
    expect(body.itinerary).toEqual([{ title: 'a' }]);
    expect(body.createdAt).toBe('SERVER_TIME');
    expect(created).toMatchObject({ id: 'new1', title: 'Triund' });
    expect(result.current.projects[0]?.id).toBe('new1');
  });

  it('updates a package, never rewriting its id or creation date', async () => {
    const { result } = loaded();
    await waitFor(() => expect(result.current.loading).toBe(false));
    fs.updateDoc.mockResolvedValue(undefined);
    await act(() => result.current.updateProject('p1', { id: 'other', createdAt: 'x', title: 'Renamed' }));
    const [ref, body] = fs.updateDoc.mock.lastCall as [unknown, Record<string, unknown>];
    expect(ref).toEqual({ path: 'users/u1/projects/p1' });
    expect(body).toEqual({ title: 'Renamed', updatedAt: 'SERVER_TIME' });
    expect(result.current.projects[0]?.title).toBe('Renamed');
  });

  it('leaves other packages alone when one is updated', async () => {
    fs.getDocs.mockResolvedValue(listSnap([docSnap('a', { title: 'A' }), docSnap('b', { title: 'B' })]));
    const { result } = renderHook(() => useProjects());
    await waitFor(() => expect(result.current.loading).toBe(false));
    fs.updateDoc.mockResolvedValue(undefined);
    await act(() => result.current.updateProject('a', { title: 'A2' }));
    expect(result.current.projects.map((p) => p.title)).toEqual(['A2', 'B']);
  });

  it('deletes a package and drops it from the list', async () => {
    const { result } = loaded();
    await waitFor(() => expect(result.current.loading).toBe(false));
    fs.deleteDoc.mockResolvedValue(undefined);
    await act(() => result.current.deleteProject('p1'));
    expect(fs.deleteDoc).toHaveBeenCalledWith({ path: 'users/u1/projects/p1' });
    expect(result.current.projects).toEqual([]);
  });

  it('refuses every write when signed out', async () => {
    auth.user = null;
    const { result } = renderHook(() => useProjects());
    await expect(result.current.addProject(trip())).rejects.toThrow('Must be logged in');
    await expect(result.current.updateProject('p1', {})).rejects.toThrow('Must be logged in');
    await expect(result.current.deleteProject('p1')).rejects.toThrow('Must be logged in');
    await expect(result.current.fetchProject('p1')).rejects.toThrow('Must be logged in');
  });
});
