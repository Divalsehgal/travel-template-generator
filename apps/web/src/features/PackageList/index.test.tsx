import { DEMO_PACKAGES } from '@parao/quote';
import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { agency, project } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import PackageList from './index';

const projects = {
  projects: [] as ReturnType<typeof project>[],
  loading: false,
  error: null as Error | null,
  reload: vi.fn(),
  deleteProject: vi.fn(),
  addProject: vi.fn(),
};
const agencyState = { exists: true, loading: false, save: vi.fn() };
const addQuote = vi.fn();
vi.mock('@/hooks/useFirestoreProjects', () => ({ useProjects: () => projects }));
vi.mock('@/hooks/useAgency', () => ({ useAgency: () => agencyState }));
vi.mock('@/hooks/useQuotes', () => ({ useQuotes: () => ({ add: addQuote }) }));

describe('PackageList', () => {
  beforeEach(() => {
    Object.assign(projects, { projects: [project(), project({ id: 'p2', title: 'Spiti' })], loading: false, error: null });
    projects.reload.mockReset();
    projects.deleteProject.mockReset().mockResolvedValue(undefined);
    projects.addProject.mockReset().mockImplementation(async (p: { title: string }) => ({ ...p, id: `new-${p.title}` }));
    Object.assign(agencyState, { exists: true, loading: false });
    agencyState.save.mockReset().mockResolvedValue(undefined);
    addQuote.mockReset().mockResolvedValue('q');
  });

  it('shows each package as a card that opens it, with one visible action and the rest in a menu, with no accessibility violations', async () => {
    const { container } = renderApp(<PackageList />);
    expect(screen.getByRole('heading', { level: 1, name: 'Packages' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Load demo data' })).not.toBeInTheDocument();
    const card = screen.getByRole('heading', { name: 'Triund Weekend Trek' }).closest('article') as HTMLElement;
    expect(within(card).getByRole('link', { name: 'Triund Weekend Trek' })).toHaveAttribute('href', '/packages/p1/edit');
    expect(within(card).getByRole('link', { name: 'Make a quote' })).toHaveAttribute('href', '/packages/p1/quote');
    expect(within(card).getByRole('button', { name: 'More actions for Triund Weekend Trek' })).toBeInTheDocument();
    expect(within(card).getByRole('menuitem', { name: 'Edit' })).toHaveAttribute('href', '/packages/p1/edit');
    expect(screen.getAllByRole('article')).toHaveLength(2);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows a skeleton while loading', () => {
    projects.loading = true;
    renderApp(<PackageList />);
    expect(screen.getByRole('status', { name: 'Loading packages' })).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });

  it('shows a real error with a way to try again', async () => {
    projects.error = new Error('offline');
    renderApp(<PackageList />);
    expect(screen.getByRole('heading', { name: 'Could not load your packages' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(projects.reload).toHaveBeenCalledOnce();
  });

  it('invites a first package when there are none', () => {
    projects.projects = [];
    renderApp(<PackageList />);
    expect(screen.getByRole('heading', { name: 'No packages yet' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Add your first package' })).toHaveAttribute('href', '/packages/new');
  });

  it('asks for agency details only once they are missing and known to be missing', () => {
    agencyState.exists = false;
    const { unmount } = renderApp(<PackageList />);
    expect(screen.getByRole('link', { name: 'Set up agency' })).toHaveAttribute('href', '/settings');
    unmount();
    agencyState.loading = true;
    renderApp(<PackageList />);
    expect(screen.queryByRole('link', { name: 'Set up agency' })).not.toBeInTheDocument();
  });

  it('loads the demo agency, packages and quotes, then says so', async () => {
    projects.projects = [];
    agencyState.exists = false;
    renderApp(<PackageList />);
    await userEvent.click(screen.getByRole('button', { name: 'Load demo data' }));
    expect(await screen.findByText('Demo data loaded')).toBeInTheDocument();
    expect(agencyState.save).toHaveBeenCalledOnce();
    expect(projects.addProject).toHaveBeenCalledTimes(DEMO_PACKAGES.length);
    expect(addQuote).toHaveBeenCalledTimes(4);
  });

  it('keeps an agency that already exists when loading the demo', async () => {
    projects.projects = [];
    renderApp(<PackageList />);
    await userEvent.click(screen.getByRole('button', { name: 'Load demo data' }));
    await screen.findByText('Demo data loaded');
    expect(agencyState.save).not.toHaveBeenCalled();
  });

  it('says so when the demo can not be loaded, and lets the button be used again', async () => {
    projects.projects = [];
    projects.addProject.mockRejectedValue(new Error('offline'));
    renderApp(<PackageList />);
    await userEvent.click(screen.getByRole('button', { name: 'Load demo data' }));
    expect(await screen.findByText(/Could not load the demo data/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Load demo data' })).toBeEnabled();
  });

  it('asks before deleting, and does nothing when cancelled', async () => {
    renderApp(<PackageList />);
    await chooseDelete('Triund Weekend Trek');
    const dialog = screen.getByRole('dialog', { name: 'Delete this package?' });
    expect(dialog).toHaveTextContent('Triund Weekend Trek will be removed');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(projects.deleteProject).not.toHaveBeenCalled();
  });

  it('deletes once confirmed, and says what was deleted', async () => {
    renderApp(<PackageList />);
    await chooseDelete('Triund Weekend Trek');
    await userEvent.click(screen.getByRole('button', { name: 'Delete package' }));
    await waitFor(() => expect(projects.deleteProject).toHaveBeenCalledWith('p1'));
    expect(await screen.findByText('Deleted "Triund Weekend Trek"')).toBeInTheDocument();
  });

  it('names a package without a title in the confirmation and the message', async () => {
    projects.projects = [project({ title: '' })];
    renderApp(<PackageList />);
    await chooseDelete('Untitled package');
    expect(screen.getByRole('dialog')).toHaveTextContent('This package will be removed');
    await userEvent.click(screen.getByRole('button', { name: 'Delete package' }));
    expect(await screen.findByText('Deleted "Untitled package"')).toBeInTheDocument();
  });

  it('says so when a delete fails', async () => {
    projects.deleteProject.mockRejectedValue(new Error('denied'));
    renderApp(<PackageList />);
    await chooseDelete('Triund Weekend Trek');
    await userEvent.click(screen.getByRole('button', { name: 'Delete package' }));
    expect(await screen.findByText(/Could not delete the package/)).toBeInTheDocument();
  });
});

/** Opens a card's menu and picks Delete, the way a person would */
async function chooseDelete(name: string) {
  const card = screen.getByRole('heading', { name }).closest('article') as HTMLElement;
  await userEvent.click(within(card).getByRole('button', { name: `More actions for ${name}` }));
  await userEvent.click(within(card).getByRole('menuitem', { name: 'Delete' }));
}

describe('agency fixture', () => {
  it('is a usable agency', () => {
    expect(agency().name).toBe('Himalayan Trails');
  });
});
