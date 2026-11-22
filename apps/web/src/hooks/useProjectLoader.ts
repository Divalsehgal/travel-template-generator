'use client';

import type { Project } from '@parao/quote';
import { useEffect, useState } from 'react';
import { useProjects } from './useFirestoreProjects';

/** One package by id. `error` is set when the fetch fails; a missing package is `project === undefined` without an error. */
export const useProjectLoader = (id?: string) => {
  const { fetchProject } = useProjects();
  const [project, setProject] = useState<Project | undefined>();
  const [isLoading, setIsLoading] = useState(!!id);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!id || !fetchProject) return;
    let live = true;
    fetchProject(id)
      .then((p) => live && setProject(p ?? undefined))
      .catch((e: unknown) => live && setError(e instanceof Error ? e : new Error('Could not load package')))
      .finally(() => live && setIsLoading(false));
    return () => {
      live = false;
    };
  }, [id, fetchProject]);

  return { project, isLoading, error };
};
