import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import DashboardPage, { metadata as dashboard } from './(workspace)/dashboard/page';
import PackagesPage, { metadata as packages } from './(workspace)/packages/page';
import EditPage, { metadata as edit } from './(workspace)/packages/[id]/edit/page';
import QuoteBuilderPage, { metadata as builder } from './(workspace)/packages/[id]/quote/page';
import NewPackagePage, { metadata as newPackage } from './(workspace)/packages/new/page';
import QuotesPage, { metadata as quotes } from './(workspace)/quotes/page';
import QuotePage, { metadata as quote } from './(workspace)/quotes/[id]/page';
import BillingPage, { metadata as billing } from './(workspace)/billing/page';
import SettingsPage, { metadata as settings } from './(workspace)/settings/page';

vi.mock('@/features/Dashboard', () => ({ default: () => <p>dashboard screen</p> }));
vi.mock('@/features/PackageList', () => ({ default: () => <p>package list screen</p> }));
vi.mock('@/features/PackageEditor', () => ({ default: ({ id }: { id?: string }) => <p>package editor {id ?? 'new'}</p> }));
vi.mock('@/features/QuoteBuilder', () => ({ default: ({ id }: { id: string }) => <p>quote builder {id}</p> }));
vi.mock('@/features/QuotesList', () => ({ default: () => <p>quotes list screen</p> }));
vi.mock('@/features/QuoteView', () => ({ default: ({ id }: { id: string }) => <p>quote view {id}</p> }));
vi.mock('@/features/Billing', () => ({ default: () => <p>billing screen</p> }));
vi.mock('@/features/AgencySettings', () => ({ default: () => <p>agency settings screen</p> }));

const params = (id: string) => ({ params: Promise.resolve({ id }) });

describe('signed-in pages', () => {
  it.each([
    ['dashboard', dashboard.title, 'Dashboard', () => <DashboardPage />, 'dashboard screen'],
    ['packages', packages.title, 'Packages', () => <PackagesPage />, 'package list screen'],
    ['new package', newPackage.title, 'New package', () => <NewPackagePage />, 'package editor new'],
    ['quotes', quotes.title, 'Quotes', () => <QuotesPage />, 'quotes list screen'],
    ['billing', billing.title, 'Plan and billing', () => <BillingPage />, 'billing screen'],
    ['settings', settings.title, 'Agency profile', () => <SettingsPage />, 'agency settings screen'],
  ])('%s has its title and shows its screen', (_name, title, expected, element, text) => {
    expect(title).toBe(expected);
    render(element());
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it('passes the id from the address to the screens that need one', async () => {
    expect(edit.title).toBe('Edit package');
    expect(builder.title).toBe('New quote');
    expect(quote.title).toBe('Quote');
    render(await EditPage(params('p7')));
    render(await QuoteBuilderPage(params('p8')));
    render(await QuotePage(params('q9')));
    expect(screen.getByText('package editor p7')).toBeInTheDocument();
    expect(screen.getByText('quote builder p8')).toBeInTheDocument();
    expect(screen.getByText('quote view q9')).toBeInTheDocument();
  });
});
