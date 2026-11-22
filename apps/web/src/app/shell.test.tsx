import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import ErrorPage from './error';
import RootLayout, { metadata as rootMetadata, viewport } from './layout';
import LoginLayout from './login/layout';
import LoginPage, { metadata as loginMetadata } from './login/page';
import MarketingLayout from './(marketing)/layout';
import NotFound from './not-found';
import Image, { alt, contentType, size } from './opengraph-image';
import QuotePage, { metadata as quoteMetadata } from './q/[id]/page';
import Styleguide from './styleguide/page';
import WorkspaceLayout, { metadata as workspaceMetadata } from './(workspace)/layout';
import Loading from './(workspace)/loading';

vi.mock('next/font/google', () => ({
  Bricolage_Grotesque: () => ({ variable: 'font-display' }),
  Instrument_Sans: () => ({ variable: 'font-text' }),
}));
vi.mock('next/og', () => ({
  ImageResponse: class {
    constructor(
      public element: unknown,
      public options: unknown,
    ) {}
  },
}));
vi.mock('@/contexts/AuthContext', () => ({ AuthProvider: ({ children }: { children: React.ReactNode }) => <div data-testid="auth">{children}</div> }));
vi.mock('@/components/AppShell', () => ({ default: ({ children }: { children: React.ReactNode }) => <div data-testid="shell">{children}</div> }));
vi.mock('@/features/PublicQuote', () => ({
  default: (p: { id: string; preview?: boolean }) => (
    <p>
      public quote {p.id} {String(p.preview)}
    </p>
  ),
}));
vi.mock('@/features/LoginCard', () => ({ default: () => <p>login card</p> }));

describe('root layout', () => {
  it('sets the language, loads both fonts, and wraps the page', () => {
    const html = renderToStaticMarkup(
      <RootLayout>
        <p>page</p>
      </RootLayout>,
    );
    expect(html).toContain('<html lang="en" class="font-display font-text">');
    expect(html).toContain('<p>page</p>');
  });

  it('describes the site for search and social', () => {
    expect(rootMetadata.applicationName).toBe('Parao');
    expect(rootMetadata.title).toMatchObject({ template: '%s | Parao' });
    expect(viewport.themeColor).toBe('#171b1e');
  });
});

describe('layouts', () => {
  it('keeps the signed-in app out of search, and behind the session shell', () => {
    expect(workspaceMetadata.robots).toEqual({ index: false, follow: false });
    render(
      <WorkspaceLayout>
        <p>inside</p>
      </WorkspaceLayout>,
    );
    expect(screen.getByTestId('auth')).toContainElement(screen.getByTestId('shell'));
    expect(screen.getByText('inside')).toBeInTheDocument();
  });

  it('gives the marketing pages a skip link, a header and a footer', () => {
    render(
      <MarketingLayout>
        <main id="main">content</main>
      </MarketingLayout>,
    );
    expect(screen.getByRole('link', { name: 'Skip to content' })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Pricing' })).toHaveLength(2);
    expect(screen.getByText('content')).toBeInTheDocument();
  });

  it('gives the login page the session provider, and keeps it out of search', () => {
    render(
      <LoginLayout>
        <LoginPage />
      </LoginLayout>,
    );
    expect(screen.getByTestId('auth')).toHaveTextContent('login card');
    expect(loginMetadata.robots).toEqual({ index: false, follow: false });
  });
});

describe('the customer quote page', () => {
  it('opens the quote by id, and is never indexed', async () => {
    const page = await QuotePage({ params: Promise.resolve({ id: 'abc' }), searchParams: Promise.resolve({}) });
    render(page);
    expect(screen.getByText('public quote abc false')).toBeInTheDocument();
    expect(quoteMetadata.robots).toEqual({ index: false, follow: false });
  });

  it('turns on preview mode only for preview=1', async () => {
    render(await QuotePage({ params: Promise.resolve({ id: 'abc' }), searchParams: Promise.resolve({ preview: '1' }) }));
    expect(screen.getByText('public quote abc true')).toBeInTheDocument();
  });
});

describe('status pages', () => {
  it('says a page does not exist, and offers a way home', () => {
    render(<NotFound />);
    expect(screen.getByRole('heading', { name: 'This page does not exist' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('shows a calm error page, logs the cause, and lets the user try again', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const reset = vi.fn();
    const error = new Error('boom');
    render(<ErrorPage error={error} reset={reset} />);
    expect(screen.getByRole('heading', { name: 'Something went wrong' })).toBeInTheDocument();
    expect(log).toHaveBeenCalledWith('Unhandled error:', error);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reset).toHaveBeenCalledOnce();
  });

  it('shows a skeleton while a signed-in page loads', () => {
    render(<Loading />);
    expect(screen.getByRole('status', { name: 'Loading page' })).toBeInTheDocument();
  });
});

describe('share image', () => {
  it('is a 1200 by 630 PNG with the product name and promise', () => {
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(contentType).toBe('image/png');
    expect(alt).toContain('Parao');
    const res = Image() as unknown as { element: unknown; options: unknown };
    expect(res.options).toEqual(size);
    expect(JSON.stringify(res.element)).toContain('Trip quotes, ready to send.');
  });
});

describe('style guide', () => {
  it('shows every component and has no automatically detectable accessibility violations', async () => {
    const { container } = render(<Styleguide />);
    expect(screen.getByRole('heading', { level: 1, name: 'Style guide' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
