import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { auth, resetAuth } from '@/test/auth';
import { axe } from '@/test/axe';
import { nextNavigationMock, router } from '@/test/next';
import LoginCard from './index';

vi.mock('next/navigation', () => nextNavigationMock());
vi.mock('@/hooks/useAuth', async () => {
  const { auth } = await import('@/test/auth');
  return { useAuth: () => auth };
});

describe('LoginCard', () => {
  beforeEach(() => {
    resetAuth();
    auth.user = null;
    router.replace.mockReset();
  });

  it('offers Google sign-in, with no accessibility violations', async () => {
    const { container } = render(<LoginCard />);
    expect(screen.getByRole('heading', { level: 1, name: 'Sign in to Parao' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Parao home' })).toHaveAttribute('href', '/');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('starts the sign-in when asked', async () => {
    auth.signInWithGoogle.mockResolvedValue(undefined);
    render(<LoginCard />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(auth.signInWithGoogle).toHaveBeenCalledOnce();
  });

  it('does not break when the popup is closed, since the provider keeps the error', async () => {
    auth.signInWithGoogle.mockRejectedValue(new Error('popup closed'));
    render(<LoginCard />);
    await userEvent.click(screen.getByRole('button', { name: 'Continue with Google' }));
    expect(auth.signInWithGoogle).toHaveBeenCalled();
  });

  it('tells the user when sign-in failed', () => {
    auth.error = new Error('popup closed');
    render(<LoginCard />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sign in did not work');
  });

  it('disables the button while signing in', () => {
    auth.loading = true;
    render(<LoginCard />);
    expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeDisabled();
  });

  it('sends a signed-in visitor straight to the dashboard', () => {
    auth.user = { uid: 'u1' };
    render(<LoginCard />);
    expect(router.replace).toHaveBeenCalledWith('/dashboard');
  });

  it('waits for the session check before redirecting', () => {
    auth.user = { uid: 'u1' };
    auth.loading = true;
    render(<LoginCard />);
    expect(router.replace).not.toHaveBeenCalled();
  });
});
