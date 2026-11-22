import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Faq } from './Faq';
import { LiveQuote } from './LiveQuote';
import { SiteFooter } from './SiteFooter';
import { SiteHeader } from './SiteHeader';
import { WaitlistForm } from './WaitlistForm';

const addDoc = vi.fn();
vi.mock('firebase/firestore', () => ({ addDoc: (...a: unknown[]) => addDoc(...a), collection: (_db: unknown, name: string) => ({ name }) }));
vi.mock('@/config/firebase', () => ({ db: {} }));

describe('SiteHeader and SiteFooter', () => {
  it('links home, pricing and sign in, with one main call to action', () => {
    render(<SiteHeader />);
    expect(screen.getByRole('link', { name: 'Parao home' })).toHaveAttribute('href', '/');
    expect(screen.getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/pricing');
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Start free' })).toHaveAttribute('href', '/login');
  });

  it('repeats the tagline and the key links in the footer', () => {
    render(<SiteFooter />);
    expect(screen.getByText('Trip quotes, ready to send.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pricing' })).toBeInTheDocument();
  });
});

describe('Faq', () => {
  it('shows every question, with the answer inside the same disclosure', () => {
    render(
      <Faq
        items={[
          { q: 'Does it handle GST?', a: 'Yes.' },
          { q: 'Do customers need an account?', a: 'No.' },
        ]}
      />,
    );
    expect(screen.getAllByText(/\?$/)).toHaveLength(2);
    expect(screen.getByText('Yes.').closest('details')).toContainElement(screen.getByText('Does it handle GST?'));
  });
});

describe('LiveQuote', () => {
  it('starts on the first trip with four travellers', () => {
    render(<LiveQuote />);
    expect(screen.getByRole('heading', { level: 2, name: 'Triund Weekend Trek' })).toBeInTheDocument();
    expect(screen.getByText('4 travellers')).toBeInTheDocument();
  });

  it('changes the quote when the trip changes', async () => {
    render(<LiveQuote />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Trip' }), '1');
    expect(screen.getByRole('heading', { level: 2, name: 'Spiti Valley Circuit' })).toBeInTheDocument();
  });

  it('adds and removes travellers, never below one or above twenty', async () => {
    render(<LiveQuote />);
    const more = screen.getByRole('button', { name: 'More travellers' });
    const fewer = screen.getByRole('button', { name: 'Fewer travellers' });
    await userEvent.click(more);
    expect(screen.getByText('5 travellers')).toBeInTheDocument();
    // fireEvent for the long runs: each click re-renders the whole quote, and user-event adds delay per click
    for (let i = 0; i < 10; i++) fireEvent.click(fewer);
    expect(screen.getByText('1 travellers')).toBeInTheDocument();
    for (let i = 0; i < 25; i++) fireEvent.click(more);
    expect(screen.getByText('20 travellers')).toBeInTheDocument();
  });
});

describe('WaitlistForm', () => {
  beforeEach(() => {
    addDoc.mockReset();
  });

  it('saves the email lower-cased with the plan, then confirms', async () => {
    addDoc.mockResolvedValue({});
    render(<WaitlistForm />);
    await userEvent.type(screen.getByLabelText('Email'), 'Priya@Agency.COM');
    await userEvent.click(screen.getByRole('button', { name: 'Join the Pro waitlist' }));
    expect(addDoc).toHaveBeenCalledWith({ name: 'waitlist' }, expect.objectContaining({ email: 'priya@agency.com', plan: 'pro' }));
    expect(await screen.findByText(/You are on the list/)).toBeInTheDocument();
  });

  it('says so, and keeps the form, when saving fails', async () => {
    addDoc.mockRejectedValue(new Error('permission-denied'));
    render(<WaitlistForm />);
    await userEvent.type(screen.getByLabelText('Email'), 'a@b.co');
    await userEvent.click(screen.getByRole('button', { name: 'Join the Pro waitlist' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not add you');
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
  });
});
