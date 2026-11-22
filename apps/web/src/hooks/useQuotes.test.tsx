import type { QuoteRecord } from '@parao/quote';
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { auth, resetAuth } from '@/test/auth';
import { docSnap, fs, listSnap, missingSnap, resetFirestore } from '@/test/firestore';
import { useQuotes } from './useQuotes';

vi.mock('firebase/firestore', async () => (await import('@/test/firestore')).firestoreMock());
vi.mock('@/config/firebase', () => ({ db: {} }));
vi.mock('./useAuth', async () => {
  const { auth } = await import('@/test/auth');
  return { useAuth: () => auth };
});

const record = (over: Partial<QuoteRecord> = {}) =>
  ({
    customer: { name: 'Aarav', phone: '9876543210' },
    status: 'sent',
    total: 1000,
    createdAt: '2026-11-20T00:00:00.000Z',
    trip: { title: 'T' },
    ...over,
  }) as QuoteRecord;
const list = (...quotes: [string, Partial<QuoteRecord>][]) => fs.getDocs.mockResolvedValue(listSnap(quotes.map(([id, q]) => docSnap(id, record(q)))));
const mount = async () => {
  const hook = renderHook(() => useQuotes());
  await waitFor(() => expect(hook.result.current.loading).toBe(false));
  return hook;
};

describe('useQuotes: loading', () => {
  beforeEach(() => {
    resetAuth();
    resetFirestore();
  });

  it('lists quotes newest first', async () => {
    list(['q1', { status: 'draft' }]);
    const { result } = await mount();
    expect(fs.getDocs).toHaveBeenCalledWith({ path: 'users/u1/quotes' });
    expect(result.current.quotes.map((q) => q.id)).toEqual(['q1']);
    expect(result.current.error).toBeNull();
  });

  it('reports a failed load, and can try again', async () => {
    fs.getDocs.mockRejectedValueOnce(new Error('offline'));
    const { result } = renderHook(() => useQuotes());
    await waitFor(() => expect(result.current.error?.message).toBe('offline'));
    list();
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBeNull();
  });

  it('describes an unexpected failure plainly', async () => {
    fs.getDocs.mockRejectedValueOnce('nope');
    const { result } = renderHook(() => useQuotes());
    await waitFor(() => expect(result.current.error?.message).toBe('Could not load quotes'));
  });

  it('waits for a user, and ignores a late answer after unmount', async () => {
    auth.user = null;
    expect(renderHook(() => useQuotes()).result.current.loading).toBe(true);
    auth.user = { uid: 'u1' };
    let resolve: (v: unknown) => void = () => undefined;
    fs.getDocs.mockReturnValue(new Promise((r) => (resolve = r)));
    const { unmount } = renderHook(() => useQuotes());
    unmount();
    await act(async () => resolve(listSnap([])));
  });
});

describe('useQuotes: what customers did on their links', () => {
  beforeEach(() => {
    resetAuth();
    resetFirestore();
    fs.updateDoc.mockResolvedValue(undefined);
  });

  it('marks a sent quote accepted when the customer accepted it, and stores the proof', async () => {
    list(['q1', { status: 'sent' }]);
    fs.getDoc.mockResolvedValue(docSnap('q1', { acceptedAt: '2026-11-21T00:00:00.000Z', viewedAt: '2026-11-20T10:00:00.000Z' }));
    const { result } = await mount();
    expect(result.current.quotes[0]).toMatchObject({ status: 'accepted', acceptedAt: '2026-11-21T00:00:00.000Z' });
    expect(fs.updateDoc).toHaveBeenCalledWith({ path: 'users/u1/quotes/q1' }, expect.objectContaining({ status: 'accepted' }));
  });

  it('records that the customer opened it without changing the status', async () => {
    list(['q1', { status: 'sent' }]);
    fs.getDoc.mockResolvedValue(docSnap('q1', { viewedAt: '2026-11-20T10:00:00.000Z' }));
    const { result } = await mount();
    expect(result.current.quotes[0]).toMatchObject({ status: 'sent', viewedAt: '2026-11-20T10:00:00.000Z' });
  });

  it('checks a draft that has been opened, but not other drafts or finished quotes', async () => {
    list(
      ['draftOpened', { status: 'draft', viewedAt: '2026-11-20T00:00:00.000Z' }],
      ['draftPlain', { status: 'draft' }],
      ['done', { status: 'accepted' }],
      ['gone', { status: 'lost' }],
    );
    fs.getDoc.mockResolvedValue(docSnap('x', { viewedAt: '2026-11-20T00:00:00.000Z' }));
    await mount();
    expect(fs.getDoc).toHaveBeenCalledTimes(1);
  });

  it('leaves a quote alone when nothing changed on the link', async () => {
    list(['q1', { status: 'sent' }]);
    fs.getDoc.mockResolvedValue(docSnap('q1', {}));
    await mount();
    expect(fs.updateDoc).not.toHaveBeenCalled();
  });

  it('copes with a missing or unreadable public copy', async () => {
    list(['a', { status: 'sent' }], ['b', { status: 'sent' }]);
    fs.getDoc.mockResolvedValueOnce(missingSnap).mockRejectedValueOnce(new Error('denied'));
    const { result } = await mount();
    expect(result.current.quotes).toHaveLength(2);
    expect(fs.updateDoc).not.toHaveBeenCalled();
  });
});

describe('useQuotes: writing', () => {
  beforeEach(() => {
    resetAuth();
    resetFirestore();
    list(['q1', { status: 'draft' }]);
  });

  it('adds a quote and a public copy without the customer’s phone number', async () => {
    const { result } = await mount();
    fs.addDoc.mockResolvedValue({ id: 'new1' });
    fs.setDoc.mockResolvedValue(undefined);
    let id = '';
    await act(async () => {
      id = await result.current.add(record({ status: 'draft' }) as Omit<QuoteRecord, 'id'>);
    });
    expect(id).toBe('new1');
    const [ref, body, options] = fs.setDoc.mock.lastCall as [unknown, { customer: { phone: string }; ownerUid: string }, unknown];
    expect(ref).toEqual({ path: 'publicQuotes/new1' });
    expect(body.customer.phone).toBe('');
    expect(body.ownerUid).toBe('u1');
    expect(options).toEqual({ merge: true });
  });

  it('updates the private record, mirrors it, and updates the list', async () => {
    const { result } = await mount();
    fs.updateDoc.mockResolvedValue(undefined);
    fs.setDoc.mockResolvedValue(undefined);
    await act(() => result.current.update('q1', { status: 'sent' }));
    expect(fs.updateDoc).toHaveBeenCalledWith({ path: 'users/u1/quotes/q1' }, { status: 'sent' });
    expect(fs.setDoc.mock.lastCall?.[1]).toMatchObject({ status: 'sent', ownerUid: 'u1' });
    expect(fs.setDoc.mock.lastCall?.[1]).not.toHaveProperty('customer');
    expect(result.current.quotes[0]?.status).toBe('sent');
  });

  it('leaves other quotes unchanged when one is updated', async () => {
    list(['q1', {}], ['q2', { status: 'draft' }]);
    fs.getDoc.mockResolvedValue(missingSnap);
    const { result } = await mount();
    fs.updateDoc.mockResolvedValue(undefined);
    fs.setDoc.mockResolvedValue(undefined);
    await act(() => result.current.update('q2', { status: 'lost' }));
    expect(result.current.quotes.map((q) => q.status)).toEqual(['sent', 'lost']);
  });

  it('fetches one quote, or null when it is gone', async () => {
    const { result } = await mount();
    fs.getDoc.mockResolvedValueOnce(docSnap('q9', record()));
    expect(await result.current.get('q9')).toMatchObject({ id: 'q9' });
    fs.getDoc.mockResolvedValueOnce(missingSnap);
    expect(await result.current.get('gone')).toBeNull();
  });

  it('refuses every write when signed out', async () => {
    auth.user = null;
    const { result } = renderHook(() => useQuotes());
    await expect(result.current.add(record() as Omit<QuoteRecord, 'id'>)).rejects.toThrow('Must be logged in');
    await expect(result.current.update('q1', {})).rejects.toThrow('Must be logged in');
    await expect(result.current.get('q1')).rejects.toThrow('Must be logged in');
  });
});
