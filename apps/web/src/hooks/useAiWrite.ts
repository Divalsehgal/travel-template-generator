'use client';

import { AI_LIMITS, type AiField } from '@parao/quote';
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useAuth } from './useAuth';

interface AiStatus {
  enabled: boolean;
  left: number | null;
  pro: boolean;
}

const OFF: AiStatus = { enabled: false, left: null, pro: false };
const URL = '/api/ai/write/';

// One status per user for the whole page, so five fields ask the server once and all show the same count
const statuses = new Map<string, AiStatus>();
const asked = new Set<string>();
const listeners = new Set<() => void>();
const setStatus = (uid: string, patch: Partial<AiStatus>) => {
  statuses.set(uid, { ...(statuses.get(uid) ?? OFF), ...patch });
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Whether Write with AI is on for this account, how many rewrites are left today, and a way to ask for one. */
export function useAiWrite() {
  const { user } = useAuth();
  const uid = user?.uid;
  const status = useSyncExternalStore(
    subscribe,
    () => (uid && statuses.get(uid)) || OFF,
    () => OFF,
  );

  useEffect(() => {
    if (!user || asked.has(user.uid)) return;
    asked.add(user.uid);
    user
      .getIdToken()
      .then((token) => fetch(URL, { headers: { Authorization: `Bearer ${token}` } }))
      .then((res) => res.json() as Promise<{ enabled?: boolean; left?: number; limit?: number }>)
      .then((s) => setStatus(user.uid, { enabled: Boolean(s.enabled), left: s.left ?? null, pro: (s.limit ?? 0) > AI_LIMITS.free }))
      .catch(() => setStatus(user.uid, OFF)); // a failed check hides the button rather than showing one that fails
  }, [user]);

  const write = useCallback(
    async (field: AiField, text: string, context?: { trip?: string; location?: string }): Promise<string> => {
      const token = await user?.getIdToken();
      const res = await fetch(URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ field, text, context }),
      });
      const body = (await res.json().catch(() => ({}))) as { text?: string; error?: string; left?: number };
      if (user && typeof body.left === 'number') setStatus(user.uid, { left: body.left });
      if (!res.ok || !body.text) throw new Error(body.error ?? 'Could not write that just now');
      return body.text;
    },
    [user],
  );

  return { ...status, write };
}
