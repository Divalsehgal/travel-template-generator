import type { Project } from '@parao/quote';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useProjectLoader } from './useProjectLoader';

const fetchProject = vi.fn();
vi.mock('./useFirestoreProjects', () => ({ useProjects: () => ({ fetchProject }) }));

const project = { id: 'p1', title: 'Triund' } as Project;

describe('useProjectLoader', () => {
  beforeEach(() => fetchProject.mockReset());

  it('loads one package by id', async () => {
    fetchProject.mockResolvedValue(project);
    const { result } = renderHook(() => useProjectLoader('p1'));
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.project).toEqual(project);
    expect(result.current.error).toBeNull();
  });

  it('gives undefined, without an error, for a package that does not exist', async () => {
    fetchProject.mockResolvedValue(null);
    const { result } = renderHook(() => useProjectLoader('gone'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.project).toBeUndefined();
    expect(result.current.error).toBeNull();
  });

  it('reports a failed load as an error', async () => {
    fetchProject.mockRejectedValueOnce(new Error('offline'));
    const first = renderHook(() => useProjectLoader('p1'));
    await waitFor(() => expect(first.result.current.error?.message).toBe('offline'));
    fetchProject.mockRejectedValueOnce(42);
    const second = renderHook(() => useProjectLoader('p1'));
    await waitFor(() => expect(second.result.current.error?.message).toBe('Could not load package'));
  });

  it('does nothing without an id (a new package)', () => {
    const { result } = renderHook(() => useProjectLoader());
    expect(result.current.isLoading).toBe(false);
    expect(fetchProject).not.toHaveBeenCalled();
  });

  it('ignores an answer that arrives after unmount', async () => {
    let resolve: (v: unknown) => void = () => undefined;
    fetchProject.mockReturnValue(new Promise((r) => (resolve = r)));
    const { unmount } = renderHook(() => useProjectLoader('p1'));
    unmount();
    resolve(project);
    await Promise.resolve();
    expect(fetchProject).toHaveBeenCalledOnce();
  });
});
