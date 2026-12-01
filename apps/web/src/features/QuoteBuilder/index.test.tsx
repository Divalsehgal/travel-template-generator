import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { agency, project } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import QuoteBuilder from './index';

const loader = { project: project() as ReturnType<typeof project> | undefined, isLoading: false, error: null as Error | null };
const agencyState = { agency: agency(), exists: true, loading: false, error: null as Error | null };
const projects = { updateProject: vi.fn() };
const quotes = { add: vi.fn(), update: vi.fn(), quotes: [] as { createdAt: string }[] };
const plan = { sub: null as { status: string; currentEnd?: number } | null, loading: false };
const print = vi.fn();
const recentsHook = { recents: { exclusions: ['Camera fees'], terms: ['Carry your ID'] }, record: vi.fn() };
vi.mock('@/hooks/useRecents', () => ({ useRecents: () => recentsHook }));
// Write with AI asks the server who you are; here it answers at once, so each screen shows the text landing in its field
vi.mock('@/hooks/useAiWrite', () => ({ useAiWrite: () => ({ enabled: true, left: 5, pro: false, write: () => Promise.resolve('Written by AI') }) }));
vi.mock('@/hooks/useProjectLoader', () => ({ useProjectLoader: () => loader }));
vi.mock('@/hooks/useAgency', () => ({ useAgency: () => agencyState }));
vi.mock('@/hooks/useFirestoreProjects', () => ({ useProjects: () => projects }));
vi.mock('@/hooks/useQuotes', () => ({ useQuotes: () => quotes }));
vi.mock('@/hooks/useSubscription', () => ({ useSubscription: () => plan }));
vi.mock('@/hooks/useQuotePrint', () => ({ useQuotePrint: () => print }));

const fill = async (name = 'Aarav Mehta', phone = '98765 43210') => {
  if (name) await userEvent.type(screen.getByLabelText('Name'), name);
  if (phone) await userEvent.type(screen.getByLabelText(/WhatsApp number/), phone);
};

describe('QuoteBuilder', () => {
  beforeEach(() => {
    Object.assign(loader, { project: project(), isLoading: false, error: null });
    Object.assign(agencyState, { agency: agency(), exists: true, loading: false, error: null });
    projects.updateProject.mockReset().mockResolvedValue(undefined);
    quotes.add.mockReset().mockResolvedValue('new1');
    quotes.update.mockReset().mockResolvedValue(undefined);
    print.mockReset();
    quotes.quotes = [];
    Object.assign(plan, { sub: null, loading: false });
  });

  it('starts from the package price and the agency defaults, with no accessibility violations', async () => {
    const { container } = renderApp(<QuoteBuilder id="p1" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Quote for Triund Weekend Trek' })).toBeInTheDocument();
    expect(screen.getByLabelText('Per person (₹)')).toHaveValue(6500);
    expect(screen.getByLabelText('GST %')).toHaveValue(5);
    expect(screen.getByRole('heading', { level: 2, name: 'Triund Weekend Trek' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    // In the closed "Edit wording" section, so outside the accessibility tree until opened
    expect(screen.getByRole('button', { name: 'Write with AI: Not included', hidden: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write with AI: Terms', hidden: true })).toBeInTheDocument();
  });

  it('shows a skeleton while the package or the agency loads', () => {
    loader.isLoading = true;
    const { unmount } = renderApp(<QuoteBuilder id="p1" />);
    expect(screen.getByRole('status', { name: 'Loading quote builder' })).toBeInTheDocument();
    unmount();
    loader.isLoading = false;
    agencyState.loading = true;
    renderApp(<QuoteBuilder id="p1" />);
    expect(screen.getByRole('status', { name: 'Loading quote builder' })).toBeInTheDocument();
  });

  it('says plainly when the package is gone, or when it could not be loaded', () => {
    loader.project = undefined;
    const { unmount } = renderApp(<QuoteBuilder id="p1" />);
    expect(screen.getByRole('heading', { name: 'Package not found' })).toBeInTheDocument();
    unmount();
    loader.error = new Error('offline');
    const second = renderApp(<QuoteBuilder id="p1" />);
    expect(screen.getByRole('heading', { name: 'Could not load this package' })).toBeInTheDocument();
    second.unmount();
    loader.error = null;
    agencyState.error = new Error('offline');
    renderApp(<QuoteBuilder id="p1" />);
    expect(screen.getByRole('heading', { name: 'Could not load this package' })).toBeInTheDocument();
  });

  it('warns when the agency has not been set up', () => {
    agencyState.exists = false;
    renderApp(<QuoteBuilder id="p1" />);
    expect(screen.getByRole('link', { name: 'Set up agency' })).toHaveAttribute('href', '/settings');
  });

  it('updates the preview as the enquiry is typed', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    await fill('Aarav Mehta', '');
    expect(screen.getAllByText('Aarav Mehta').length).toBeGreaterThan(0);
    fireEvent.change(screen.getByLabelText('Travellers'), { target: { value: '4' } });
    expect(screen.getByText(/× 4 travellers/)).toBeInTheDocument();
  });

  it('keeps the numbers sensible when fields are cleared or negative', () => {
    renderApp(<QuoteBuilder id="p1" />);
    fireEvent.change(screen.getByLabelText('Travellers'), { target: { value: '0' } });
    expect(screen.getByLabelText('Travellers')).toHaveValue(1);
    fireEvent.change(screen.getByLabelText('Discount (₹)'), { target: { value: '-5' } });
    fireEvent.change(screen.getByLabelText('Valid (days)'), { target: { value: '' } });
    expect(screen.getByLabelText('Valid (days)')).toHaveValue(1);
    fireEvent.change(screen.getByLabelText('Advance %'), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText('Start date'), { target: { value: '2026-12-12' } });
    expect(screen.getByLabelText('Start date')).toHaveValue('2026-12-12');
  });

  it('does not submit or reload the page when Enter is pressed in the form', () => {
    renderApp(<QuoteBuilder id="p1" />);
    const form = screen.getByLabelText('Name').closest('form') as HTMLFormElement;
    const prevented = !fireEvent.submit(form);
    expect(prevented).toBe(true);
  });

  it('lets the wording be edited for one quote', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    await userEvent.click(screen.getByText('Edit wording for this quote'));
    fireEvent.change(screen.getByLabelText('Terms'), { target: { value: 'Custom term' } });
    fireEvent.change(screen.getByLabelText('Not included'), { target: { value: 'Custom exclusion' } });
    // once in the field and once on the quote preview
    expect(screen.getAllByText('Custom term')).toHaveLength(2);
    expect(screen.getAllByText('Custom exclusion')).toHaveLength(2);
  });

  it('lets AI write the wording for one quote', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    await userEvent.click(screen.getByText('Edit wording for this quote'));
    fireEvent.change(screen.getByLabelText('Terms'), { target: { value: 'advance 30' } });
    fireEvent.change(screen.getByLabelText('Not included'), { target: { value: 'flights visa' } });
    await userEvent.click(screen.getByRole('button', { name: 'Write with AI: Terms' }));
    await userEvent.click(screen.getByRole('button', { name: 'Write with AI: Not included' }));
    expect(screen.getByLabelText('Terms')).toHaveValue('Written by AI');
    expect(screen.getByLabelText('Not included')).toHaveValue('Written by AI');
  });

  it('says what is missing, instead of silently doing nothing, when the PDF is asked for too early', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    expect(screen.getByText('Fill in the enquiry; the quote updates as you type.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(screen.getAllByText('Add the customer’s name').length).toBeGreaterThan(0);
    expect(quotes.add).not.toHaveBeenCalled();
    expect(print).not.toHaveBeenCalled();
  });

  it('asks for a price when there is none', async () => {
    loader.project = project({ price: undefined });
    renderApp(<QuoteBuilder id="p1" />);
    await fill('Aarav', '');
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(screen.getAllByText('Add a price per person').length).toBeGreaterThan(0);
  });

  it('offers wording used before, and remembers it when the quote is saved', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    await userEvent.click(screen.getByText('Edit wording for this quote'));
    await userEvent.click(screen.getByRole('button', { name: 'Carry your ID' }));
    await userEvent.click(screen.getByRole('button', { name: 'Camera fees' }));
    expect((screen.getByLabelText('Terms') as HTMLTextAreaElement).value).toMatch(/Carry your ID$/);
    await fill('Aarav Mehta', '');
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await vi.waitFor(() =>
      expect(recentsHook.record).toHaveBeenCalledWith({
        exclusions: expect.arrayContaining(['Camera fees']),
        terms: expect.arrayContaining(['Carry your ID']),
      }),
    );
  });

  it('saves the quote as a draft, then prints it', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    await fill('Aarav Mehta', '');
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(print).toHaveBeenCalledOnce());
    expect(quotes.add).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'draft', projectId: 'p1', total: 13_650, customer: { name: 'Aarav Mehta', phone: '' } }),
    );
  });

  it('updates the same quote on the next action instead of saving a second one', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(print).toHaveBeenCalledOnce());
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(print).toHaveBeenCalledTimes(2));
    expect(quotes.add).toHaveBeenCalledOnce();
    expect(quotes.update).toHaveBeenCalledWith('new1', expect.not.objectContaining({ status: expect.anything() }));
  });

  it('keeps WhatsApp switched off, and says why, until there is a number', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    const button = screen.getByRole('button', { name: 'Send on WhatsApp' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-describedby', 'whatsapp-hint');
    expect(screen.getByText(/Add the customer’s WhatsApp number/)).toBeInTheDocument();
    await fill();
    expect(screen.getByRole('button', { name: 'Send on WhatsApp' })).toBeEnabled();
    expect(screen.queryByText(/Add the customer’s WhatsApp number/)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Send on WhatsApp' })).not.toHaveAttribute('aria-describedby');
  });

  it('marks the quote sent, opens WhatsApp with the customer link, and says so', async () => {
    const tab = { location: { href: '' } };
    vi.spyOn(window, 'open').mockReturnValue(tab as unknown as Window);
    renderApp(<QuoteBuilder id="p1" />);
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Send on WhatsApp' }));
    expect(await screen.findByText('Quote saved and ready to send')).toBeInTheDocument();
    expect(quotes.add).toHaveBeenCalledWith(expect.objectContaining({ status: 'sent' }));
    expect(tab.location.href).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
    expect(decodeURIComponent(tab.location.href)).toContain('/q/new1');
  });

  it('still saves when the browser blocks the new tab', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    renderApp(<QuoteBuilder id="p1" />);
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Send on WhatsApp' }));
    expect(await screen.findByText('Quote saved and ready to send')).toBeInTheDocument();
  });

  it('marks an existing quote sent when it is sent after being downloaded', async () => {
    vi.spyOn(window, 'open').mockReturnValue(null);
    renderApp(<QuoteBuilder id="p1" />);
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(print).toHaveBeenCalled());
    await userEvent.click(screen.getByRole('button', { name: 'Send on WhatsApp' }));
    await screen.findByText('Quote saved and ready to send');
    expect(quotes.update).toHaveBeenCalledWith('new1', expect.objectContaining({ status: 'sent' }));
  });

  it('says so when saving fails, and lets it be tried again', async () => {
    quotes.add.mockRejectedValue(new Error('offline'));
    renderApp(<QuoteBuilder id="p1" />);
    await fill();
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(await screen.findByText(/Could not save the quote/)).toBeInTheDocument();
    expect(print).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Download PDF' })).toBeEnabled();
  });

  it('offers to keep a changed price as the package price, and says so', async () => {
    renderApp(<QuoteBuilder id="p1" />);
    expect(screen.queryByRole('button', { name: /as the package price/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Per person (₹)'), { target: { value: '7000' } });
    await userEvent.click(screen.getByRole('button', { name: 'Save ₹7000 as the package price' }));
    expect(projects.updateProject).toHaveBeenCalledWith('p1', { price: 7000 });
    expect(await screen.findByText('Package price updated')).toBeInTheDocument();
  });

  it('says so when the package price could not be updated', async () => {
    projects.updateProject.mockRejectedValue(new Error('denied'));
    renderApp(<QuoteBuilder id="p1" />);
    fireEvent.change(screen.getByLabelText('Per person (₹)'), { target: { value: '7000' } });
    await userEvent.click(screen.getByRole('button', { name: 'Save ₹7000 as the package price' }));
    expect(await screen.findByText('Could not update the price')).toBeInTheDocument();
  });
});
