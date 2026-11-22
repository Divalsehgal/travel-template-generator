'use client';

import type { Project, ProjectCreate } from '@parao/quote';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  type DocumentData,
} from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { db } from '../config/firebase';
import { useAuth } from './useAuth';

// Firestore rejects undefined values, so drop them recursively. Timestamp and FieldValue instances are left alone.
const removeUndefinedValues = (value: unknown): DocumentData => {
  const strip = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(strip);
    if (v !== null && typeof v === 'object' && v.constructor === Object) {
      return Object.fromEntries(
        Object.entries(v)
          .filter(([, x]) => x !== undefined)
          .map(([k, x]) => [k, strip(x)]),
      );
    }
    return v;
  };
  return strip(value) as DocumentData;
};

const isoDate = (value: unknown) => (value instanceof Timestamp ? value.toDate().toISOString() : value);

const toProject = (id: string, data: DocumentData): Project =>
  ({ ...data, id, createdAt: isoDate(data.createdAt), updatedAt: isoDate(data.updatedAt) }) as Project;

export const useProjects = () => {
  const { user } = useAuth();
  const uid = user?.uid;
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!uid) return;
    let live = true;
    getDocs(query(collection(db, 'users', uid, 'projects'), orderBy('createdAt', 'desc')))
      .then((snap) => {
        if (!live) return;
        setProjects(snap.docs.map((d) => toProject(d.id, d.data())));
        setError(null);
      })
      .catch((e: unknown) => live && setError(e instanceof Error ? e : new Error('Could not load packages')))
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [uid, attempt]);

  /** Tries the list again after a failure */
  const reload = useCallback(() => {
    setLoading(true);
    setAttempt((n) => n + 1);
  }, []);

  const requireUid = useCallback(() => {
    if (!uid) throw new Error('Must be logged in');
    return uid;
  }, [uid]);

  const fetchProject = useCallback(
    async (id: string): Promise<Project | null> => {
      const snap = await getDoc(doc(db, 'users', requireUid(), 'projects', id));
      return snap.exists() ? toProject(snap.id, snap.data()) : null;
    },
    [requireUid],
  );

  const addProject = useCallback(
    async (data: ProjectCreate): Promise<Project> => {
      const ref = await addDoc(
        collection(db, 'users', requireUid(), 'projects'),
        removeUndefinedValues({ ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }),
      );
      const created = { ...data, id: ref.id, createdAt: new Date().toISOString() };
      setProjects((prev) => [created, ...prev]);
      return created;
    },
    [requireUid],
  );

  const updateProject = useCallback(
    async (id: string, data: Partial<Project>): Promise<void> => {
      // id and createdAt never change after creation
      const { id: _id, createdAt: _createdAt, ...rest } = data;
      await updateDoc(doc(db, 'users', requireUid(), 'projects', id), removeUndefinedValues({ ...rest, updatedAt: serverTimestamp() }));
      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p)));
    },
    [requireUid],
  );

  const deleteProject = useCallback(
    async (id: string): Promise<void> => {
      await deleteDoc(doc(db, 'users', requireUid(), 'projects', id));
      setProjects((prev) => prev.filter((p) => p.id !== id));
    },
    [requireUid],
  );

  return { projects, loading, error, reload, fetchProject, addProject, updateProject, deleteProject };
};
