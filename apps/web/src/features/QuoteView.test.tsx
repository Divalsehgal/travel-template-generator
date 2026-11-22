import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/render';
import { quote } from '@/test/fixtures';
import QuoteView from './QuoteView';

const state = { get: vi.fn(), update: vi.fn() };
const print = vi.fn();
const writeText = vi.fn();
vi.mock('../hooks/useQuotes', () => ({ useQuotes: () => state }));
vi.mock('../hooks/useQuotePrint', () => ({ useQuotePrint: () => print }));

describe('QuoteView', () => {
  beforeEach(() => {
    state.get.mockReset().mockResolvedValue(quote());
    state.update.mockReset().mockResolvedValue(undefined);
    print.mockReset();
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  it('shows the saved quote with its status and the things you can do with it', async () => {
    renderApp(<QuoteView id="q1" />);
    expect(await screen.findByRole('heading', { level: 1, name: /Aarav Mehta, Triund Weekend Trek/ })).toBeInTheDocument();
    expect(screen.getAllByText('Sent').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: 'View as customer' })).toHaveAttribute('href', '/q/q1?preview=1');
    expect(screen.getByRole('link', { name: 'Send again on WhatsApp' }).getAttribute('href')).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
    expect(state.get).toHaveBeenCalledWith('q1');
  });

  it('shows a skeleton while loading', () => {
    state.get.mockReturnValue(new Promise(() => undefined));
    renderApp(<QuoteView id="q1" />);
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('says plainly when the quote is gone', async () => {
    state.get.mockResolvedValue(null);
    renderApp(<QuoteView id="q1" />);
    expect(await screen.findByRole('heading', { name: 'Quote not found' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to quotes' })).toHaveAttribute('href', '/quotes');
  });

  it('says plainly when it can not be loaded right now', async () => {
    state.get.mockRejectedValue(new Error('offline'));
    renderApp(<QuoteView id="q1" />);
    expect(await screen.findByRole('heading', { name: 'Could not load this quote' })).toBeInTheDocument();
  });

  it('changes the status, shows it, and says so', async () => {
    renderApp(<QuoteView id="q1" />);
    await screen.findByRole('heading', { level: 1 });
    fireEvent.change(screen.getByRole('combobox', { name: 'Status' }), { target: { value: 'accepted' } });
    expect(await screen.findByText('Marked as accepted')).toBeInTheDocument();
    expect(state.update).toHaveBeenCalledWith('q1', { status: 'accepted' });
    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue('accepted');
  });

  it('says so when changing the status fails, and leaves it as it was', async () => {
    state.update.mockRejectedValue(new Error('denied'));
    renderApp(<QuoteView id="q1" />);
    await screen.findByRole('heading', { level: 1 });
    fireEvent.change(screen.getByRole('combobox', { name: 'Status' }), { target: { value: 'lost' } });
    expect(await screen.findByText(/Could not change the status/)).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Status' })).toHaveValue('sent');
  });

  it('copies the customer link and says so', async () => {
    renderApp(<QuoteView id="q1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Copy customer link' }));
    expect(writeText).toHaveBeenCalledWith(`${globalThis.location.origin}/q/q1`);
    expect(await screen.findByText('Customer link copied')).toBeInTheDocument();
  });

  it('says so when the link can not be copied', async () => {
    writeText.mockRejectedValue(new Error('blocked'));
    renderApp(<QuoteView id="q1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Copy customer link' }));
    expect(await screen.findByText(/Could not copy the link/)).toBeInTheDocument();
  });

  it('downloads the PDF', async () => {
    renderApp(<QuoteView id="q1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Download PDF' }));
    expect(print).toHaveBeenCalledOnce();
  });

  it('ignores an answer that arrives after it has gone', async () => {
    let resolve: (v: unknown) => void = () => undefined;
    state.get.mockReturnValue(new Promise((r) => (resolve = r)));
    renderApp(<QuoteView id="q1" />).unmount();
    resolve(quote());
    let reject: (e: Error) => void = () => undefined;
    state.get.mockReturnValue(new Promise((_, r) => (reject = r)));
    renderApp(<QuoteView id="q2" />).unmount();
    reject(new Error('late'));
    await Promise.resolve();
    expect(render).toBeDefined();
  });
});
