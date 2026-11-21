import type { Project, ProjectCreate } from '@parao/quote';

/** What useProjects() returns. */
export interface UseProjectsReturn {
  projects: Project[];
  loading: boolean;
  error: Error | null;
  getProject: (id: string) => Project | undefined;
  fetchProject?: (id: string) => Promise<Project | null>;
  addProject: (data: ProjectCreate) => Project | Promise<Project>;
  updateProject: (id: string, data: Partial<Project>) => void | Promise<void>;
  deleteProject: (id: string) => void | Promise<void>;
  resetToDefault: () => void | Promise<void>;
  createDefaultProject?: () => Promise<Project>;
}
