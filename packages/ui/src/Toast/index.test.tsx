import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from '../test/axe';
import { ToastProvider, useToast } from './index';

describe('Toast', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  const Trigger = ({ tone }: { tone?: 'info' | 'success' | 'error' }) => {
    const toast = useToast();
    return <button onClick={() => toast('Saved it', tone)}>go</button>;
  };

  it('shows a message in a polite live region', async () => {
    const { container } = render(
      <ToastProvider>
        <Trigger />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'go' }));
    expect(screen.getByRole('region', { name: 'Notifications' })).toHaveAttribute('aria-live', 'polite');
    expect(screen.getByRole('status')).toHaveTextContent('Saved it');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('announces errors assertively enough to interrupt', async () => {
    render(
      <ToastProvider>
        <Trigger tone="error" />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'go' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Saved it');
  });

  it('can be dismissed by hand', async () => {
    render(
      <ToastProvider>
        <Trigger tone="success" />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'go' }));
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss notification' }));
    expect(screen.queryByText('Saved it')).not.toBeInTheDocument();
  });

  it('goes away on its own, errors after longer than the rest', () => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Trigger tone="success" />
        <Trigger tone="error" />
      </ToastProvider>,
    );
    const [ok, bad] = screen.getAllByRole('button', { name: 'go' }) as [HTMLElement, HTMLElement];
    fireEvent.click(ok);
    fireEvent.click(bad);
    expect(screen.getAllByText('Saved it')).toHaveLength(2);
    act(() => vi.advanceTimersByTime(4100));
    expect(screen.getAllByText('Saved it')).toHaveLength(1);
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText('Saved it')).not.toBeInTheDocument();
  });

  it('is an error to ask for a toast outside the provider', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<Trigger />)).toThrow('useToast must be used inside a ToastProvider');
  });
});
