import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { agency, project } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import QuoteBuilder from './index';

const quotes = { add: vi.fn(), update: vi.fn(), quotes: [] as { createdAt: string }[] };
const plan = { sub: null as { status: string; currentEnd?: number } | null, loading: false };
const recentsHook = { recents: {}, record: vi.fn() };
vi.mock('@/hooks/useRecents', () => ({ useRecents: () => recentsHook }));
// Write with AI asks the server who you are; on these screens it is enough that the button is there
vi.mock('@/hooks/useAiWrite', () => ({ useAiWrite: () => ({ enabled: true, left: 5, pro: false, write: vi.fn() }) }));
vi.mock('@/hooks/useProjectLoader', () => ({ useProjectLoader: () => ({ project: project(), isLoading: false, error: null }) }));
vi.mock('@/hooks/useAgency', () => ({ useAgency: () => ({ agency: agency(), exists: true, loading: false, error: null }) }));
vi.mock('@/hooks/useFirestoreProjects', () => ({ useProjects: () => ({ updateProject: vi.fn() }) }));
vi.mock('@/hooks/useQuotes', () => ({ useQuotes: () => quotes }));
vi.mock('@/hooks/useSubscription', () => ({ useSubscription: () => plan }));
vi.mock('@/hooks/useQuotePrint', () => ({ useQuotePrint: () => vi.fn() }));

const fill = async () => {
  await userEvent.type(screen.getByLabelText('Name'), 'Aarav Mehta');
  await userEvent.type(screen.getByLabelText(/WhatsApp number/), '98765 43210');
};

describe('QuoteBuilder free plan limit', () => {
  beforeEach(() => {
    quotes.add.mockReset().mockResolvedValue('new1');
    quotes.update.mockReset().mockResolvedValue(undefined);
    quotes.quotes = [];
    Object.assign(plan, { sub: null, loading: false });
  });

  const used = (n: number) => Array.from({ length: n }, () => ({ createdAt: new Date().toISOString() }));

  it('stops a new quote once the month’s free quotes are used, and points to Pro', async () => {
    quotes.quotes = used(5);
    renderApp(<QuoteBuilder id="p1" />);
    await fill();
    expect(screen.getByRole('link', { name: /Go Pro/ })).toHaveAttribute('href', '/billing');
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(quotes.add).not.toHaveBeenCalled();
  });

  it('does not block while the plan is still loading, or on Pro', async () => {
    quotes.quotes = used(9);
    plan.loading = true;
    const { unmount } = renderApp(<QuoteBuilder id="p1" />);
    expect(screen.queryByRole('link', { name: /Go Pro/ })).not.toBeInTheDocument();
    unmount();
    Object.assign(plan, { loading: false, sub: { status: 'active' } });
    renderApp(<QuoteBuilder id="p1" />);
    expect(screen.queryByRole('link', { name: /Go Pro/ })).not.toBeInTheDocument();
  });

  it('lets a quote that is already saved be sent again at the limit', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(quotes.add).toHaveBeenCalledTimes(1);
    quotes.quotes = used(5);
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(quotes.update).toHaveBeenCalled();
  });
});
