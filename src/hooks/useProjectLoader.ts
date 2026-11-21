'use client';

import { useState, useEffect } from 'react';
import { useProjects } from './useFirestoreProjects';
import type { Project } from '../types/project';

export const useProjectLoader = (id?: string) => {
  const { fetchProject } = useProjects();
  const [project, setProject] = useState<Project | undefined>();
  const [isLoading, setIsLoading] = useState(!!id);

  useEffect(() => {
    if (!id || !fetchProject) return;
    fetchProject(id).then(p => setProject(p ?? undefined)).finally(() => setIsLoading(false));
  }, [id, fetchProject]);

  return { project, isLoading };
};
