'use client';

import { useState, useEffect } from 'react';
import type { Project } from '@parao/quote';
import { useProjects } from './useFirestoreProjects';

export const useProjectLoader = (id?: string) => {
  const { fetchProject } = useProjects();
  const [project, setProject] = useState<Project | undefined>();
  const [isLoading, setIsLoading] = useState(!!id);

  useEffect(() => {
    if (!id || !fetchProject) return;
    void fetchProject(id)
      .then((p) => setProject(p ?? undefined))
      .catch((error: unknown) => console.error('Could not load package:', error))
      .finally(() => setIsLoading(false));
  }, [id, fetchProject]);

  return { project, isLoading };
};
