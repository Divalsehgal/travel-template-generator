import { beforeEach, describe, expect, it, vi } from 'vitest';

const execFileSync = vi.fn();
vi.mock('node:child_process', () => ({ execFileSync: (...args: unknown[]) => execFileSync(...args) }));

describe('gitDate', () => {
  // Braces matter: returning the mock would make Vitest call it as a teardown hook
  beforeEach(() => {
    execFileSync.mockReset();
  });

  it('returns the commit date git prints', async () => {
    execFileSync.mockReturnValue('2026-11-22T10:00:00+05:30\n');
    const { gitDate } = await import('./git');
    expect(gitDate('some/file.tsx')).toBe('2026-11-22T10:00:00+05:30');
    expect(execFileSync).toHaveBeenCalledWith('git', ['log', '-1', '--format=%cI', '--', 'some/file.tsx'], expect.objectContaining({ encoding: 'utf8' }));
  });

  it('is undefined for a file git has no history for', async () => {
    execFileSync.mockReturnValue('\n');
    const { gitDate } = await import('./git');
    expect(gitDate('new/file.tsx')).toBeUndefined();
  });

  it('is undefined when git is not available or this is not a checkout', async () => {
    execFileSync.mockImplementation(() => {
      throw new Error('not a git repository');
    });
    const { gitDate } = await import('./git');
    expect(gitDate('any')).toBeUndefined();
  });
});
