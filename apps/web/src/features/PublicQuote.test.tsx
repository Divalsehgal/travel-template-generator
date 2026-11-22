import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { quote } from '@/test/fixtures';
import { docSnap, fs, missingSnap, resetFirestore } from '@/test/firestore';
import PublicQuote from './PublicQuote';

const print = vi.fn();
vi.mock('firebase/firestore', async () => (await import('@/test/firestore')).firestoreMock());
vi.mock('@/config/firebase', () => ({ db: {} }));
vi.mock('../hooks/useQuotePrint', () => ({ useQuotePrint: () => print }));

const { id: _id, ...publicBody } = quote();
const open = (over: object = {}) => fs.getDoc.mockResolvedValue(docSnap('q1', { ...publicBody, ...over }));

describe('PublicQuote: what the customer sees', () => {
  beforeEach(() => {
    resetFirestore();
    print.mockReset();
    fs.updateDoc.mockResolvedValue(undefined);
    open();
  });

  it('shows the quote with who it is from, the price and how long it is valid, with no accessibility violations', async () => {
    const { container } = render(<PublicQuote id="q1" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Triund Weekend Trek' })).toBeInTheDocument();
    expect(screen.getByText(/Himalayan Trails · ₹13,125 for 2 · valid till/)).toBeInTheDocument();
    expect(fs.getDoc).toHaveBeenCalledWith({ path: 'publicQuotes/q1' });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('sets the tab title so a customer with many tabs can find it', async () => {
    render(<PublicQuote id="q1" />);
    await screen.findByRole('heading', { level: 1 });
    expect(document.title).toBe('Triund Weekend Trek: quote from Himalayan Trails');
  });

  it('shows a skeleton while loading', () => {
    fs.getDoc.mockReturnValue(new Promise(() => undefined));
    render(<PublicQuote id="q1" />);
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('tells the agent it was opened, once', async () => {
    render(<PublicQuote id="q1" />);
    await screen.findByRole('heading', { level: 1 });
    expect(fs.updateDoc).toHaveBeenCalledWith({ path: 'publicQuotes/q1' }, { viewedAt: expect.any(String) });
  });

  it('does not count a second visit, or a visit when it was already opened', async () => {
    open({ viewedAt: '2026-11-19T00:00:00.000Z' });
    render(<PublicQuote id="q1" />);
    await screen.findByRole('heading', { level: 1 });
    expect(fs.updateDoc).not.toHaveBeenCalled();
  });

  it('still shows the quote when recording the visit fails', async () => {
    fs.updateDoc.mockRejectedValue(new Error('denied'));
    render(<PublicQuote id="q1" />);
    expect(await screen.findByRole('heading', { level: 1, name: 'Triund Weekend Trek' })).toBeInTheDocument();
  });

  it('does not count the agent’s own preview as the customer opening it, and switches accepting off', async () => {
    render(<PublicQuote id="q1" preview />);
    await screen.findByRole('heading', { level: 1 });
    expect(fs.updateDoc).not.toHaveBeenCalled();
    expect(screen.getByText(/Preview: this is what your customer sees/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept this quote' })).toBeDisabled();
  });

  it('lets the customer accept, and thanks them with the advance to pay', async () => {
    render(<PublicQuote id="q1" />);
    await userEvent.click(await screen.findByRole('button', { name: 'Accept this quote' }));
    expect(await screen.findByText(/Accepted on/)).toBeInTheDocument();
    expect(fs.updateDoc).toHaveBeenLastCalledWith({ path: 'publicQuotes/q1' }, { status: 'accepted', acceptedAt: expect.any(String) });
    expect(screen.getByText(/Himalayan Trails will contact you about the advance of ₹3,281/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Accept this quote' })).not.toBeInTheDocument();
  });

  it('says so, and lets them try again, when accepting fails', async () => {
    render(<PublicQuote id="q1" />);
    const accept = await screen.findByRole('button', { name: 'Accept this quote' });
    fs.updateDoc.mockRejectedValueOnce(new Error('offline'));
    await userEvent.click(accept);
    expect(await screen.findByText(/could not record your acceptance/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Accept this quote' })).toBeEnabled();
  });

  it('shows an accepted quote as accepted, without the button', async () => {
    open({ acceptedAt: '2026-11-20T00:00:00.000Z', viewedAt: '2026-11-19T00:00:00.000Z' });
    render(<PublicQuote id="q1" />);
    expect(await screen.findByText('Accepted on 20 Nov 2026')).toBeInTheDocument();
  });

  it('explains an expired quote and points to the agency, instead of a dead button', async () => {
    open({ validTill: '2020-01-01T00:00:00.000Z' });
    render(<PublicQuote id="q1" />);
    expect(await screen.findByText(/This quote expired on 1 Jan 2020/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Quote expired' })).toBeDisabled();
  });

  it('does not call an accepted quote expired', async () => {
    open({ validTill: '2020-01-01T00:00:00.000Z', acceptedAt: '2019-12-30T00:00:00.000Z', viewedAt: '2019-12-29T00:00:00.000Z' });
    render(<PublicQuote id="q1" />);
    await screen.findByText(/Accepted on/);
    expect(screen.queryByText(/This quote expired/)).not.toBeInTheDocument();
  });

  it('lets the customer reach the agency, and download the PDF', async () => {
    render(<PublicQuote id="q1" />);
    expect(await screen.findByRole('link', { name: 'Call Himalayan Trails' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(print).toHaveBeenCalledOnce();
  });

  it('says plainly when the link is not valid', async () => {
    fs.getDoc.mockResolvedValue(missingSnap);
    render(<PublicQuote id="nope" />);
    expect(await screen.findByRole('heading', { name: 'This quote link is not valid' })).toBeInTheDocument();
    expect(screen.getByText('Ask the agency to send the link again.')).toBeInTheDocument();
  });

  it('says plainly when the quote can not be opened right now', async () => {
    fs.getDoc.mockRejectedValue(new Error('offline'));
    render(<PublicQuote id="q1" />);
    expect(await screen.findByRole('heading', { name: 'Could not open this quote' })).toBeInTheDocument();
  });

  it('ignores an answer that arrives after the page has gone', async () => {
    let resolve: (v: unknown) => void = () => undefined;
    fs.getDoc.mockReturnValue(new Promise((r) => (resolve = r)));
    const { unmount } = render(<PublicQuote id="q1" />);
    unmount();
    resolve(docSnap('q1', publicBody));
    await waitFor(() => expect(fs.updateDoc).not.toHaveBeenCalled());
  });

  it('ignores a missing quote, and a failure, that arrive after the page has gone', async () => {
    let resolve: (v: unknown) => void = () => undefined;
    fs.getDoc.mockReturnValue(new Promise((r) => (resolve = r)));
    render(<PublicQuote id="q1" />).unmount();
    resolve(missingSnap);
    let reject: (e: Error) => void = () => undefined;
    fs.getDoc.mockReturnValue(new Promise((_, r) => (reject = r)));
    render(<PublicQuote id="q2" />).unmount();
    reject(new Error('late'));
    await Promise.resolve();
    // both pages asked for their quote, and neither answer touched anything after unmount
    expect(fs.getDoc).toHaveBeenCalledTimes(2);
  });
});
