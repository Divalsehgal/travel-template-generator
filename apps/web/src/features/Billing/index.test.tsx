import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { renderApp } from '@/test/render';
import Billing from './index';

const getIdToken = vi.fn();
const plan = { sub: null as { status: string; currentEnd?: number } | null, loading: false };
const quotes = { quotes: [] as { createdAt: string }[], loading: false };
vi.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ user: { getIdToken } }) }));
vi.mock('@/hooks/useSubscription', () => ({ useSubscription: () => plan }));
vi.mock('@/hooks/useQuotes', () => ({ useQuotes: () => quotes }));

const assign = vi.fn();
const fetchMock = vi.fn();

beforeEach(() => {
  Object.assign(plan, { sub: null, loading: false });
  Object.assign(quotes, { quotes: [{ createdAt: new Date().toISOString() }], loading: false });
  getIdToken.mockReset().mockResolvedValue('tok');
  fetchMock.mockReset();
  assign.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.spyOn(globalThis, 'location', 'get').mockReturnValue({ assign } as unknown as Location);
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('Billing', () => {
  it('shows free usage and a Go Pro button, with no accessibility violations', async () => {
    const { container } = renderApp(<Billing />);
    expect(screen.getByRole('heading', { level: 2, name: 'Free' })).toBeInTheDocument();
    expect(screen.getByText('1 of 5 quotes made this month.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says when the free quotes for the month are used up', () => {
    quotes.quotes = Array.from({ length: 5 }, () => ({ createdAt: new Date().toISOString() }));
    renderApp(<Billing />);
    expect(screen.getByText(/All free quotes are used/)).toBeInTheDocument();
  });

  it('shows a loading state while the plan loads', () => {
    plan.loading = true;
    renderApp(<Billing />);
    expect(screen.getByLabelText('Loading your plan')).toBeInTheDocument();
  });

  it('shows a loading state while quotes load', () => {
    quotes.loading = true;
    renderApp(<Billing />);
    expect(screen.getByLabelText('Loading your plan')).toBeInTheDocument();
  });

  it('sends the signed-in user to the payment page', async () => {
    fetchMock.mockResolvedValue({ ok: true, json: () => Promise.resolve({ url: 'https://rzp.io/i/abc' }) });
    renderApp(<Billing />);
    await userEvent.click(screen.getByRole('button', { name: 'Go Pro' }));
    expect(fetchMock).toHaveBeenCalledWith('/api/billing/subscribe/', { method: 'POST', headers: { Authorization: 'Bearer tok' } });
    expect(assign).toHaveBeenCalledWith('https://rzp.io/i/abc');
  });

  it.each([
    ['the server refuses', { ok: false, json: () => Promise.resolve({ error: 'x' }) }],
    ['no address comes back', { ok: true, json: () => Promise.resolve({}) }],
  ])('says so and re-enables the button when %s', async (_n, res) => {
    fetchMock.mockResolvedValue(res);
    renderApp(<Billing />);
    await userEvent.click(screen.getByRole('button', { name: 'Go Pro' }));
    expect(await screen.findByText(/Could not start the payment/)).toBeInTheDocument();
    expect(assign).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Go Pro' })).toBeEnabled();
  });

  it('shows Pro as unlimited, with no upgrade button', () => {
    plan.sub = { status: 'active' };
    renderApp(<Billing />);
    expect(screen.getByRole('heading', { level: 2, name: 'Pro' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Go Pro' })).not.toBeInTheDocument();
  });

  it('says until when a cancelled plan lasts', () => {
    plan.sub = { status: 'cancelled', currentEnd: Math.floor(Date.now() / 1000) + 5 * 86_400 };
    renderApp(<Billing />);
    expect(screen.getByText(/Cancelled: stays on until/)).toBeInTheDocument();
  });

  it('warns when the last payment failed', () => {
    plan.sub = { status: 'pending', currentEnd: Math.floor(Date.now() / 1000) };
    renderApp(<Billing />);
    expect(screen.getByText(/last payment did not go through/)).toBeInTheDocument();
  });

  it('leaves out the end date when a cancelled plan has none recorded', () => {
    plan.sub = { status: 'cancelled' };
    renderApp(<Billing />);
    expect(screen.queryByText(/stays on until/)).not.toBeInTheDocument();
  });
});
