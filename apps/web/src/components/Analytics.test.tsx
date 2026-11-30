import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Analytics } from './Analytics';

vi.mock('next/script', () => ({
  default: (p: { src: string; 'data-domain': string }) => <i data-testid="script" data-src={p.src} data-domain={p['data-domain']} />,
}));

describe('Analytics', () => {
  it('loads the Plausible script for the configured domain', () => {
    const { getByTestId } = render(<Analytics domain="parao.example" />);
    expect(getByTestId('script')).toHaveAttribute('data-domain', 'parao.example');
    expect(getByTestId('script').dataset.src).toContain('plausible.io');
  });

  it('renders nothing without a domain', () => {
    const { container } = render(<Analytics />);
    expect(container).toBeEmptyDOMElement();
  });
});
