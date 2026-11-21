import { useState, useEffect, useCallback } from 'react';
import { collection, doc, getDoc, getDocs, addDoc, updateDoc, orderBy, query } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from './useAuth';
import type { QuoteRecord } from '../types/quote';

const clean = <T,>(x: T): T => JSON.parse(JSON.stringify(x));

export const useQuotes = () => {
  const { user } = useAuth();
  const [quotes, setQuotes] = useState<QuoteRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const col = useCallback(() => collection(db, 'users', user!.uid, 'quotes'), [user]);

  useEffect(() => {
    if (!user) return;
    getDocs(query(col(), orderBy('createdAt', 'desc')))
      .then(s => setQuotes(s.docs.map(d => ({ ...(d.data() as QuoteRecord), id: d.id }))))
      .finally(() => setLoading(false));
  }, [user, col]);

  const add = useCallback(async (q: Omit<QuoteRecord, 'id'>) => (await addDoc(col(), clean(q))).id, [col]);

  const update = useCallback(async (id: string, patch: Partial<QuoteRecord>) => {
    await updateDoc(doc(db, 'users', user!.uid, 'quotes', id), clean(patch));
    setQuotes(prev => prev.map(q => (q.id === id ? { ...q, ...patch } : q)));
  }, [user]);

  const get = useCallback(async (id: string): Promise<QuoteRecord | null> => {
    const snap = await getDoc(doc(db, 'users', user!.uid, 'quotes', id));
    return snap.exists() ? { ...(snap.data() as QuoteRecord), id: snap.id } : null;
  }, [user]);

  return { quotes, loading, add, update, get };
};
