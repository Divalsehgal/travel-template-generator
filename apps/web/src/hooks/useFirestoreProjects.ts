'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
  type DocumentData,
} from 'firebase/firestore';
import type { Project, ProjectCreate } from '@parao/quote';
import { db } from '../config/firebase';
import { useAuth } from './useAuth';
import sampleDemo from '../data/samplePackage.json';
import type { UseProjectsReturn } from '../types/hooks';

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

export const useProjects = (): UseProjectsReturn => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);

  // Get the user's projects collection reference
  const getProjectsRef = useCallback(() => {
    if (!user) return null;
    return collection(db, 'users', user.uid, 'projects');
  }, [user]);

  // Load projects from Firestore
  useEffect(() => {
    const loadProjects = async () => {
      if (!user) {
        setProjects([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const projectsRef = getProjectsRef();
        if (!projectsRef) return;

        const q = query(projectsRef, orderBy('createdAt', 'desc'));
        const snapshot = await getDocs(q);

        const loadedProjects: Project[] = snapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            ...data,
            id: doc.id,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
            updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : data.updatedAt,
          } as Project;
        });

        setProjects(loadedProjects);
        setError(null);
      } catch (err) {
        const errorMessage = err instanceof Error ? err : new Error('Error loading projects');
        console.error('Error loading projects:', errorMessage);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    void loadProjects();
  }, [user, getProjectsRef]);

  // Get single project by ID
  const getProject = useCallback(
    (id: string): Project | undefined => {
      return projects.find((p) => p.id === id);
    },
    [projects],
  );

  // Fetch single project from Firestore (async version)
  const fetchProject = useCallback(
    async (id: string): Promise<Project | null> => {
      if (!user) return null;

      try {
        const projectRef = doc(db, 'users', user.uid, 'projects', id);
        const projectSnap = await getDoc(projectRef);

        if (!projectSnap.exists()) return null;

        const data = projectSnap.data();
        return {
          ...data,
          id: projectSnap.id,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : data.updatedAt,
        } as Project;
      } catch (err) {
        console.error('Error fetching project:', err);
        return null;
      }
    },
    [user],
  );

  // Add new project
  const addProject = useCallback(
    async (data: ProjectCreate): Promise<Project> => {
      if (!user) {
        throw new Error('Must be logged in to create projects');
      }

      const projectsRef = getProjectsRef();
      if (!projectsRef) {
        throw new Error('Could not access projects collection');
      }

      const projectData = {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const cleanData = removeUndefinedValues(projectData);
      const docRef = await addDoc(projectsRef, cleanData);

      const newProject: Project = {
        ...(data as Project),
        id: docRef.id,
        createdAt: new Date().toISOString(),
      };

      setProjects((prev) => [newProject, ...prev]);
      return newProject;
    },
    [user, getProjectsRef],
  );

  // Update existing project
  const updateProject = useCallback(
    async (id: string, data: Partial<Project>): Promise<void> => {
      if (!user) {
        throw new Error('Must be logged in to update projects');
      }

      const projectRef = doc(db, 'users', user.uid, 'projects', id);

      // id and createdAt never change after creation
      const { id: _id, createdAt: _createdAt, ...rest } = data;
      const cleanData = removeUndefinedValues({ ...rest, updatedAt: serverTimestamp() });
      await updateDoc(projectRef, cleanData);

      setProjects((prev) => prev.map((p) => (p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p)));
    },
    [user],
  );

  // Delete project
  const deleteProject = useCallback(
    async (id: string): Promise<void> => {
      if (!user) {
        throw new Error('Must be logged in to delete projects');
      }

      const projectRef = doc(db, 'users', user.uid, 'projects', id);
      await deleteDoc(projectRef);

      setProjects((prev) => prev.filter((p) => p.id !== id));
    },
    [user],
  );

  // Create a sample project from a demo dataset for new users
  const createDefaultProject = useCallback(async (): Promise<Project> => {
    // Remove id, createdAt, updatedAt from demo content as Firestore will generate these
    const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, ...projectData } = sampleDemo as Record<string, unknown>;
    return await addProject(projectData as ProjectCreate);
  }, [addProject]);

  // Reset to default (creates a new default project)
  const resetToDefault = useCallback(async (): Promise<void> => {
    await createDefaultProject();
  }, [createDefaultProject]);

  return {
    projects,
    loading,
    error,
    getProject,
    fetchProject,
    addProject,
    updateProject,
    deleteProject,
    resetToDefault,
    createDefaultProject,
  };
};
