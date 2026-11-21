import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextNavigationMock, pathname, router } from '@/test/next';
import AppShell from './index';

const auth = { user: null as unknown, loading: false, signOut: vi.fn() };
vi.mock('next/navigation', () => nextNavigationMock());
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }));

describe('AppShell', () => {
  beforeEach(() => {
    router.replace.mockReset();
    auth.signOut.mockReset();
    auth.user = { uid: 'u1' };
    auth.loading = false;
    pathname.current = '/quotes';
  });

  it('shows a blank busy frame while the session is being checked', () => {
    auth.loading = true;
    const { container } = render(<AppShell>secret</AppShell>);
    expect(container.firstChild).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('sends visitors without a session to the login page, and shows them nothing', () => {
    auth.user = null;
    render(<AppShell>secret</AppShell>);
    expect(router.replace).toHaveBeenCalledWith('/login');
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
  });

  it('shows the nav and the page for a signed-in user, marking the current section', () => {
    render(<AppShell>page body</AppShell>);
    expect(screen.getByText('page body')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sent quotes' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Packages' })).not.toHaveAttribute('aria-current');
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('signs out from the nav', async () => {
    render(<AppShell>x</AppShell>);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(auth.signOut).toHaveBeenCalledOnce();
  });
});
