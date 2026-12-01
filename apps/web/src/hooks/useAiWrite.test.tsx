import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAiWrite } from './useAiWrite';

let auth: { user: { uid: string; getIdToken: () => Promise<string> } | null } = { user: null };
vi.mock('./useAuth', () => ({ useAuth: () => auth }));

const fetchMock = vi.fn();
vi.stubGlobal('fetch', fetchMock);
const respond = (status: number, body: unknown) => Promise.resolve(new Response(JSON.stringify(body), { status }));
// Each test signs in as its own user, because the status is shared for the whole page per user
const signIn = (uid: string) => (auth = { user: { uid, getIdToken: () => Promise.resolve('tok') } });

afterEach(() => {
  fetchMock.mockReset();
  auth = { user: null };
});

describe('useAiWrite', () => {
  it('stays off and asks nothing while signed out', () => {
    const { result } = renderHook(() => useAiWrite());
    expect(result.current).toMatchObject({ enabled: false, left: null, pro: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('asks the server once for every field on the page', async () => {
    signIn('a');
    fetchMock.mockImplementation(() => respond(200, { enabled: true, left: 7, limit: 10 }));
    const one = renderHook(() => useAiWrite());
    const two = renderHook(() => useAiWrite());
    await waitFor(() => expect(two.result.current).toMatchObject({ enabled: true, left: 7, pro: false }));
    expect(one.result.current.left).toBe(7);
    expect(fetchMock).toHaveBeenCalledExactlyOnceWith('/api/ai/write/', { headers: { Authorization: 'Bearer tok' } });
  });

  it('knows Pro from the limit, and treats a failed check as off', async () => {
    signIn('pro');
    fetchMock.mockImplementation(() => respond(200, { enabled: true, left: 100, limit: 100 }));
    const pro = renderHook(() => useAiWrite());
    await waitFor(() => expect(pro.result.current.pro).toBe(true));
    signIn('down');
    fetchMock.mockRejectedValue(new Error('offline'));
    const down = renderHook(() => useAiWrite());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
    expect(down.result.current.enabled).toBe(false);
  });

  it('stays off when the server says Cloudflare is not set up', async () => {
    signIn('unset');
    fetchMock.mockImplementation(() => respond(200, { enabled: false }));
    const { result } = renderHook(() => useAiWrite());
    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    await waitFor(() => expect(result.current).toMatchObject({ enabled: false, left: null, pro: false }));
  });

  it('writes, and every field sees the new count', async () => {
    signIn('b');
    fetchMock.mockImplementationOnce(() => respond(200, { enabled: true, left: 7, limit: 10 }));
    const one = renderHook(() => useAiWrite());
    const two = renderHook(() => useAiWrite());
    await waitFor(() => expect(one.result.current.left).toBe(7));
    fetchMock.mockImplementationOnce(() => respond(200, { text: 'You drive up.', left: 6 }));
    let text = '';
    await act(async () => {
      text = await one.result.current.write('dayDetails', 'rohtang', { trip: 'Manali' });
    });
    expect(text).toBe('You drive up.');
    expect(two.result.current.left).toBe(6);
    const [, init] = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ field: 'dayDetails', text: 'rohtang', context: { trip: 'Manali' } });
  });

  it('throws the server’s reason, and still updates the count', async () => {
    signIn('c');
    fetchMock.mockImplementationOnce(() => respond(200, { enabled: true, left: 1, limit: 10 }));
    const { result } = renderHook(() => useAiWrite());
    await waitFor(() => expect(result.current.left).toBe(1));
    fetchMock.mockImplementationOnce(() => respond(429, { error: 'No rewrites left today', left: 0 }));
    await act(() => expect(result.current.write('terms', 'advance')).rejects.toThrow('No rewrites left today'));
    expect(result.current.left).toBe(0);
    fetchMock.mockImplementationOnce(() => respond(500, {}));
    await act(() => expect(result.current.write('terms', 'advance')).rejects.toThrow('Could not write that just now'));
  });
});
