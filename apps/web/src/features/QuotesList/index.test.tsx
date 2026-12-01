import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { quote } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import { QuoteStatusMenu } from '@/components/QuoteStatusMenu';
import QuotesList, { quoteActivity } from './index';

// A stat's figure sits right after its label; "Accepted" is also a status pill, so find the label by its neighbour
const stat = (label: string) => screen.getAllByText(label).find((el) => el.nextElementSibling?.tagName === 'STRONG')?.nextElementSibling;

const state = { quotes: [] as ReturnType<typeof quote>[], loading: false, error: null as Error | null, reload: vi.fn(), update: vi.fn() };
vi.mock('@/hooks/useQuotes', () => ({ useQuotes: () => state }));

describe('QuotesList', () => {
  beforeEach(() => {
    Object.assign(state, {
      quotes: [
        quote({ id: 'a', status: 'sent', total: 10_000, customer: { name: 'Priya', phone: '' } }),
        quote({ id: 'b', status: 'accepted', total: 20_000, acceptedAt: '2026-11-19T00:00:00.000Z', customer: { name: 'Kabir', phone: '' } }),
        quote({ id: 'c', status: 'draft', total: 500, customer: { name: 'Neha', phone: '' } }),
      ],
      loading: false,
      error: null,
    });
    state.reload.mockReset();
    state.update.mockReset().mockResolvedValue(undefined);
  });

  it('summarises the pipeline and lists every quote, with no accessibility violations', async () => {
    const { container } = renderApp(<QuotesList />);
    expect(screen.getByRole('heading', { level: 1, name: 'Quotes' })).toBeInTheDocument();
    expect(stat('Waiting for a reply')).toHaveTextContent('₹10,000');
    expect(stat('Accepted')).toHaveTextContent('₹20,000');
    expect(stat('Quoted in total')).toHaveTextContent('₹30,500');
    expect(screen.getAllByRole('row')).toHaveLength(4);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows a skeleton while loading', () => {
    state.loading = true;
    renderApp(<QuotesList />);
    expect(screen.getByRole('status', { name: 'Loading quotes' })).toBeInTheDocument();
  });

  it('shows a real error with a way to try again', async () => {
    state.error = new Error('offline');
    renderApp(<QuotesList />);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(state.reload).toHaveBeenCalledOnce();
  });

  it('points to the packages when there are no quotes', () => {
    state.quotes = [];
    renderApp(<QuotesList />);
    expect(screen.getByRole('heading', { name: 'No quotes yet' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pick a package' })).toHaveAttribute('href', '/packages');
  });

  it('filters by status, and says when a status has none', async () => {
    renderApp(<QuotesList />);
    await userEvent.click(screen.getByRole('button', { name: 'Accepted 1' }));
    expect(screen.getAllByRole('row')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Accepted 1' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Lost 0' }));
    expect(screen.getByRole('heading', { name: 'No lost quotes' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'All 3' }));
    expect(screen.getAllByRole('row')).toHaveLength(4);
  });

  it('changes a status and says so', async () => {
    renderApp(<QuotesList />);
    const row = screen.getByText('Priya').closest('tr') as HTMLElement;
    await userEvent.click(within(row).getByRole('menuitemradio', { name: 'Lost' }));
    expect(state.update).toHaveBeenCalledWith('a', { status: 'lost' });
    expect(await screen.findByText('Priya marked as lost')).toBeInTheDocument();
  });

  it('says so when a status change fails', async () => {
    state.update.mockRejectedValue(new Error('denied'));
    renderApp(<QuotesList />);
    const row = screen.getByText('Priya').closest('tr') as HTMLElement;
    await userEvent.click(within(row).getByRole('menuitemradio', { name: 'Lost' }));
    expect(await screen.findByText(/Could not change the status/)).toBeInTheDocument();
  });

  it('shows what the customer did on their link', () => {
    state.quotes = [quote({ id: 'x', viewedAt: '2026-11-19T00:00:00.000Z' }), quote({ id: 'y', acceptedAt: '2026-11-20T00:00:00.000Z' })];
    renderApp(<QuotesList />);
    expect(screen.getByText(/opened 19 Nov 2026/)).toBeInTheDocument();
    expect(screen.getByText(/accepted by customer/)).toBeInTheDocument();
  });
});

describe('quoteActivity', () => {
  it('prefers acceptance over opening, and is empty when nothing happened', () => {
    expect(quoteActivity({ acceptedAt: '2026-11-20T00:00:00.000Z', viewedAt: '2026-11-19T00:00:00.000Z' })).toBe('  ·  accepted by customer');
    expect(quoteActivity({ viewedAt: '2026-11-19T00:00:00.000Z' })).toBe('  ·  opened 19 Nov 2026');
    expect(quoteActivity({})).toBe('');
  });
});

describe('QuoteStatusMenu', () => {
  it('shows the status as the button, offers the four statuses, and reports only a change', async () => {
    const onChange = vi.fn();
    renderApp(<QuoteStatusMenu value="sent" onChange={onChange} />);
    expect(screen.getByRole('button', { name: 'Status: Sent' })).toHaveAttribute('aria-haspopup', 'menu');
    expect(screen.getAllByRole('menuitemradio').map((o) => o.textContent)).toEqual(['Draft', 'Sent', 'Accepted', 'Lost']);
    expect(screen.getByRole('menuitemradio', { name: 'Sent' })).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Sent' }));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('menuitemradio', { name: 'Accepted' }));
    expect(onChange).toHaveBeenCalledWith('accepted');
  });
});
