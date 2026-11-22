import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { agency } from '@/test/fixtures';
import AgencyContact from './AgencyContact';

describe('AgencyContact', () => {
  it('offers a call, WhatsApp and email when the agency has them', () => {
    render(<AgencyContact agency={agency()} tripTitle="Triund Trek" />);
    expect(screen.getByRole('region', { name: 'Contact Himalayan Trails' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Call Himalayan Trails' })).toHaveAttribute('href', 'tel:+919876543210');
    const whatsapp = screen.getByRole('link', { name: 'WhatsApp' });
    expect(whatsapp.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/919876543210\?text=/);
    expect(whatsapp).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: 'Email' }).getAttribute('href')).toBe('mailto:hi@trails.in?subject=Quote%20for%20Triund%20Trek');
  });

  it('offers only a phone, or only an email, when that is all there is', () => {
    const { unmount } = render(<AgencyContact agency={agency({ email: '' })} tripTitle="T" />);
    expect(screen.queryByRole('link', { name: 'Email' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'WhatsApp' })).toBeInTheDocument();
    unmount();
    render(<AgencyContact agency={agency({ phone: '' })} tripTitle="T" />);
    expect(screen.queryByRole('link', { name: /Call/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Email' })).toBeInTheDocument();
  });

  it('shows nothing at all when there is no way to reach the agency', () => {
    const { container } = render(<AgencyContact agency={agency({ phone: '', email: '' })} tripTitle="T" />);
    expect(container).toBeEmptyDOMElement();
  });
});
