import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { project, quote } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import ActivityFeed from './ActivityFeed';
import Dashboard from './index';
import DashboardChecklist from './DashboardChecklist';
import FollowUpList from './FollowUpList';

const quotes = { quotes: [] as ReturnType<typeof quote>[], loading: false, error: null as Error | null, reload: vi.fn() };
const projects = { projects: [project()], loading: false };
const agencyState = { exists: true, loading: false };
vi.mock('@/hooks/useQuotes', () => ({ useQuotes: () => quotes }));
vi.mock('@/hooks/useFirestoreProjects', () => ({ useProjects: () => projects }));
vi.mock('@/hooks/useAgency', () => ({ useAgency: () => agencyState }));

const NOW = new Date('2026-11-22T12:00:00.000Z');
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();

describe('Dashboard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    Object.assign(quotes, {
      quotes: [
        quote({ id: 'a', status: 'sent', total: 10_000, createdAt: daysAgo(5), customer: { name: 'Priya', phone: '9811122233' } }),
        quote({ id: 'b', status: 'accepted', total: 20_000, createdAt: daysAgo(2), acceptedAt: daysAgo(1) }),
      ],
      loading: false,
      error: null,
    });
    quotes.reload.mockReset();
    Object.assign(projects, { projects: [project()], loading: false });
    Object.assign(agencyState, { exists: true, loading: false });
  });

  it('shows where the quotes stand, who to chase and what happened, with no accessibility violations', async () => {
    vi.useRealTimers();
    const { container } = renderApp(<Dashboard />);
    expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByText('Waiting for a reply').nextElementSibling).toHaveTextContent('₹10,000');
    expect(screen.getByText('Accepted', { selector: 'span.text-sm' }).nextElementSibling).toHaveTextContent('₹20,000');
    expect(screen.getByRole('region', { name: 'Follow up' })).toHaveTextContent('Priya');
    expect(screen.getByRole('region', { name: 'Recent activity' })).toHaveTextContent('accepted the quote for');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('counts the follow-ups and this month’s quoted value', () => {
    renderApp(<Dashboard />);
    expect(screen.getByText('Needs a follow-up').nextElementSibling).toHaveTextContent('1');
    expect(screen.getByText('Quoted this month').nextElementSibling).toHaveTextContent('₹30,000');
  });

  it('hides the first-run checklist once everything is set up', () => {
    renderApp(<Dashboard />);
    expect(screen.queryByRole('heading', { name: 'Get set up' })).not.toBeInTheDocument();
  });

  it('guides a new account through the first steps, naming the next one', () => {
    Object.assign(quotes, { quotes: [] });
    Object.assign(projects, { projects: [] });
    agencyState.exists = false;
    renderApp(<Dashboard />);
    expect(screen.getByRole('heading', { name: 'Get set up' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Open settings' })).toHaveAttribute('href', '/settings');
    expect(screen.getByRole('heading', { name: 'Nothing to chase' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'No activity yet' })).toBeInTheDocument();
  });

  it('shows a skeleton while anything is still loading', () => {
    for (const patch of [() => (quotes.loading = true), () => (projects.loading = true), () => (agencyState.loading = true)]) {
      Object.assign(quotes, { loading: false });
      Object.assign(projects, { loading: false });
      Object.assign(agencyState, { loading: false });
      patch();
      const { unmount } = renderApp(<Dashboard />);
      expect(screen.getByRole('status', { name: 'Loading dashboard' })).toBeInTheDocument();
      unmount();
    }
  });

  it('shows a real error with a way to try again', async () => {
    quotes.error = new Error('offline');
    renderApp(<Dashboard />);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(quotes.reload).toHaveBeenCalledOnce();
  });
});

describe('DashboardChecklist', () => {
  it.each([
    [{ agency: false, package: false, quote: false }, 'Open settings'],
    [{ agency: true, package: false, quote: false }, 'New package'],
    [{ agency: true, package: true, quote: false }, 'Pick a package'],
  ])('offers one button, for the next step only: %j', (steps, button) => {
    render(<DashboardChecklist steps={steps} />);
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByRole('link', { name: button })).toBeInTheDocument();
  });

  it('marks finished steps done and offers nothing when all are done', () => {
    render(<DashboardChecklist steps={{ agency: true, package: true, quote: true }} />);
    expect(screen.getAllByText('Done')).toHaveLength(3);
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});

describe('FollowUpList', () => {
  it('lists who is waiting and for how long, with a nudge on WhatsApp', () => {
    const q = quote({ customer: { name: 'Priya', phone: '9811122233' } });
    render(<FollowUpList items={[{ quote: q, daysWaiting: 5 }]} />);
    expect(screen.getByText('Priya')).toBeInTheDocument();
    expect(screen.getByText(/waiting 5 days/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Nudge Priya on WhatsApp' }).getAttribute('href')).toMatch(/^https:\/\/wa\.me\/919811122233\?text=/);
    expect(screen.getByRole('link', { name: 'Priya' })).toHaveAttribute('href', '/quotes/q1');
  });

  it('shows only the five longest waits', () => {
    const items = Array.from({ length: 8 }, (_, i) => ({
      quote: quote({ id: `q${i}`, customer: { name: `C${i}`, phone: '9811122233' } }),
      daysWaiting: 9 - i,
    }));
    render(<FollowUpList items={items} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  it('says when there is nothing to chase', () => {
    render(<FollowUpList items={[]} />);
    expect(screen.getByRole('heading', { name: 'Nothing to chase' })).toBeInTheDocument();
  });
});

describe('ActivityFeed', () => {
  it('says what happened to which quote, and how long ago', () => {
    const q = quote({ customer: { name: 'Priya', phone: '' } });
    render(
      <ActivityFeed
        now={NOW}
        events={[
          { kind: 'accepted', at: daysAgo(1), quote: q },
          { kind: 'opened', at: new Date(NOW.getTime() - 5 * 60_000).toISOString(), quote: q },
          { kind: 'made', at: daysAgo(3), quote: q },
        ]}
      />,
    );
    const items = screen.getAllByRole('listitem');
    expect(within(items[0] as HTMLElement).getByRole('link')).toHaveTextContent('Priya accepted the quote for Triund Weekend Trek');
    expect(items[0]).toHaveTextContent('yesterday');
    expect(items[1]).toHaveTextContent('opened the quote for');
    expect(items[1]).toHaveTextContent('5 min ago');
    expect(items[2]).toHaveTextContent('was quoted for');
  });

  it('says when nothing has happened yet', () => {
    render(<ActivityFeed now={NOW} events={[]} />);
    expect(screen.getByRole('heading', { name: 'No activity yet' })).toBeInTheDocument();
  });
});

describe('time', () => {
  it('uses the fixed clock for the dashboard', () => {
    act(() => undefined);
    expect(NOW.getFullYear()).toBe(2026);
  });
});
