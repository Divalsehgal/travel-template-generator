import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextNavigationMock, pathname, router } from '@/test/next';
import AppShell from './index';

const auth = { user: null as unknown, loading: false, signOut: vi.fn() };
vi.mock('next/navigation', () => nextNavigationMock());
const agency = { name: '', logo: undefined as string | undefined, color: '#b4412b' };
vi.mock('../ThemeToggle', () => ({ default: () => <button type="button">theme</button> }));
vi.mock('../../hooks/useAuth', () => ({ useAuth: () => auth }));
vi.mock('../../hooks/useAgency', () => ({ useAgency: () => ({ agency }) }));

describe('AppShell', () => {
  beforeEach(() => {
    router.replace.mockReset();
    auth.signOut.mockReset();
    auth.user = { uid: 'u1' };
    auth.loading = false;
    pathname.current = '/quotes';
    agency.name = '';
    agency.logo = undefined;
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
    expect(screen.getByRole('link', { name: 'Quotes' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Packages' })).not.toHaveAttribute('aria-current');
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('names the workspace: the agency, else a placeholder until it is set up', () => {
    const { rerender } = render(<AppShell>x</AppShell>);
    expect(screen.getByRole('link', { name: /Your agency/ })).toHaveAttribute('href', '/dashboard');
    agency.name = 'Himalayan Trails Co.';
    rerender(<AppShell>y</AppShell>);
    expect(screen.getByRole('link', { name: /Himalayan Trails Co./ })).toBeInTheDocument();
    agency.logo = 'data:image/png;base64,AA==';
    const { container } = render(<AppShell>z</AppShell>);
    expect(container.querySelector('aside img')).toHaveAttribute('src', agency.logo);
    expect(screen.getAllByText('Powered by Parao').length).toBeGreaterThan(0);
  });

  it('closes the phone menu sheet when a link in it is followed', async () => {
    const hidePopover = vi.fn();
    HTMLElement.prototype.hidePopover = hidePopover;
    render(<AppShell>x</AppShell>);
    await userEvent.click(screen.getByRole('link', { name: 'Packages' }));
    expect(hidePopover).toHaveBeenCalled();
  });

  it('signs out from the account menu', async () => {
    render(<AppShell>x</AppShell>);
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(auth.signOut).toHaveBeenCalledOnce();
  });

  it('shows who is signed in: their name, else their email, else a plain P', () => {
    auth.user = { uid: 'u1', displayName: 'Dival Sehgal', email: 'd@x.in' };
    const { rerender } = render(<AppShell>x</AppShell>);
    expect(screen.getByText('Dival Sehgal')).toBeInTheDocument();
    expect(screen.getByText('d@x.in')).toBeInTheDocument();
    auth.user = { uid: 'u1', displayName: null, email: 'd@x.in' };
    rerender(<AppShell>y</AppShell>);
    expect(screen.getAllByText('d@x.in')).toHaveLength(1);
    auth.user = { uid: 'u1', displayName: null, email: null };
    rerender(<AppShell>z</AppShell>);
    expect(screen.getByRole('button', { name: 'Account' })).toHaveTextContent('P');
  });
});
