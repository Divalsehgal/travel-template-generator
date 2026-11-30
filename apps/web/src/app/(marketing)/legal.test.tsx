import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from '@/test/axe';
import Privacy, { metadata as privacyMeta } from './privacy/page';
import Terms, { metadata as termsMeta } from './terms/page';

describe.each([
  ['Privacy policy', Privacy, privacyMeta, /Google account/],
  ['Terms of use', Terms, termsMeta, /Free plan includes 5 quotes/],
])('%s', (title, Page, meta, text) => {
  it('has one h1, real content, a canonical address and no accessibility violations', async () => {
    const { container } = render(<Page />);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    expect(screen.getByText(text)).toBeInTheDocument();
    expect(meta.alternates?.canonical).toContain(title === 'Terms of use' ? '/terms/' : '/privacy/');
    expect(await axe(container)).toHaveNoViolations();
  });
});
