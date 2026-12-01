import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { project } from '@/test/fixtures';
import { nextNavigationMock, router } from '@/test/next';
import { renderApp } from '@/test/render';
import PackageEditor from './index';

const loader = { project: undefined as ReturnType<typeof project> | undefined, isLoading: false, error: null as Error | null };
const projects = { addProject: vi.fn(), updateProject: vi.fn() };
const recentsHook = { recents: { location: ['Kaza, Himachal'], duration: ['7 Days / 6 Nights'], inclusions: ['Hotel stay'] }, record: vi.fn() };
vi.mock('@/hooks/useRecents', () => ({ useRecents: () => recentsHook }));
// Write with AI asks the server who you are; here it answers at once, so each screen shows the text landing in its field
vi.mock('@/hooks/useAiWrite', () => ({ useAiWrite: () => ({ enabled: true, left: 5, pro: false, write: () => Promise.resolve('Written by AI') }) }));
vi.mock('next/navigation', () => nextNavigationMock());
vi.mock('@/hooks/useProjectLoader', () => ({ useProjectLoader: () => loader }));
vi.mock('@/hooks/useFirestoreProjects', () => ({ useProjects: () => projects }));
vi.mock('@/components/ImageUpload', () => ({
  default: (p: { value?: string; onChange: (v: string) => void }) => (
    <button onClick={() => p.onChange('https://cdn/new.jpg')}>{p.value ? `photo ${p.value}` : 'add photo'}</button>
  ),
}));

const name = () => screen.getByLabelText('Trip name');
const dayTitle = (n: number) => screen.getByLabelText(`Day ${n} title`);

describe('PackageEditor: a new package', () => {
  beforeEach(() => {
    Object.assign(loader, { project: undefined, isLoading: false, error: null });
    projects.addProject.mockReset().mockResolvedValue({ id: 'new1' });
    projects.updateProject.mockReset().mockResolvedValue(undefined);
    router.push.mockReset();
  });

  it('starts with one empty day, with no accessibility violations', async () => {
    const { container } = renderApp(<PackageEditor />);
    expect(screen.getByRole('heading', { level: 1, name: 'New package' })).toBeInTheDocument();
    expect(dayTitle(1)).toHaveValue('');
    expect(await axe(container)).toHaveNoViolations();
    expect(screen.getByRole('button', { name: 'Write with AI: Day 1 details' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Write with AI: Included' })).toBeInTheDocument();
  });

  it('lets AI write a day and the inclusions', async () => {
    renderApp(<PackageEditor />);
    await userEvent.type(screen.getByLabelText('Day 1 details'), 'rohtang snow');
    await userEvent.click(screen.getByRole('button', { name: 'Write with AI: Day 1 details' }));
    expect(await screen.findByDisplayValue('Written by AI')).toBe(screen.getByLabelText('Day 1 details'));
    await userEvent.type(screen.getByLabelText('Included, one per line'), 'hotel meals');
    await userEvent.click(screen.getByRole('button', { name: 'Write with AI: Included' }));
    expect(await screen.findAllByDisplayValue('Written by AI')).toHaveLength(2);
  });

  it('says what is missing, and saves nothing, when the form is empty', async () => {
    renderApp(<PackageEditor />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Give the trip a name')).toBeInTheDocument();
    expect(screen.getAllByRole('alert').some((a) => a.textContent === 'Add at least one day')).toBe(true);
    expect(await screen.findByText('Fix the highlighted fields and save again')).toBeInTheDocument();
    expect(projects.addProject).not.toHaveBeenCalled();
  });

  it('draws the customer’s view as you type, and counts down what is missing', async () => {
    renderApp(<PackageEditor />);
    const preview = within(screen.getByRole('complementary', { name: 'Preview' }));
    expect(preview.getByText('Your trip name')).toBeInTheDocument();
    expect(preview.getByText('No days')).toBeInTheDocument();
    expect(preview.getByText('4 to go before you quote')).toBeInTheDocument();
    expect(preview.queryByRole('list', { name: 'Trail' })).toBeNull();

    await userEvent.type(name(), 'Spiti');
    await userEvent.type(screen.getByLabelText('Location'), 'Kaza');
    fireEvent.change(screen.getByLabelText('Price per person (₹)'), { target: { value: '24000' } });
    await userEvent.type(dayTitle(1), 'Arrive');
    expect(preview.getByText('1 day')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add day' }));
    expect(dayTitle(2)).toHaveFocus(); // typing goes into the new day, not into pressing Add day again
    await userEvent.keyboard('Kaza');
    await userEvent.type(screen.getByLabelText('Included, one per line'), 'Hotel{enter}Cab');
    await userEvent.click(screen.getByRole('button', { name: 'add photo' }));

    expect(preview.getByText('Spiti')).toBeInTheDocument();
    expect(preview.getByText('₹24,000')).toBeInTheDocument();
    expect(
      within(preview.getByRole('list', { name: 'Trail' }))
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['Arrive', 'Kaza']);
    expect(preview.getByText('2 things included')).toBeInTheDocument();
    expect(preview.getByText('Ready to quote')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/^Duration/), '2 Days');
    expect(preview.getByText('2 Days')).toBeInTheDocument();
  });

  it('is not red before anyone has tried to save', () => {
    renderApp(<PackageEditor />);
    expect(screen.queryByText('Give the trip a name')).not.toBeInTheDocument();
    expect(name()).not.toHaveAttribute('aria-invalid');
  });

  it('offers what was entered before, and remembers what is saved', async () => {
    renderApp(<PackageEditor />);
    await userEvent.click(screen.getByRole('button', { name: 'Kaza, Himachal' }));
    await userEvent.click(screen.getByRole('button', { name: '7 Days / 6 Nights' }));
    await userEvent.type(screen.getByLabelText('Included, one per line'), 'Guide');
    await userEvent.click(screen.getByRole('button', { name: 'Hotel stay' }));
    expect(screen.getByLabelText('Location')).toHaveValue('Kaza, Himachal');
    expect(screen.getByLabelText(/^Duration/)).toHaveValue('7 Days / 6 Nights');
    expect(screen.getByLabelText('Included, one per line')).toHaveValue('Guide\nHotel stay');
    await userEvent.type(name(), 'Spiti');
    await userEvent.type(dayTitle(1), 'Arrive');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await vi.waitFor(() =>
      expect(recentsHook.record).toHaveBeenCalledWith({ location: ['Kaza, Himachal'], duration: ['7 Days / 6 Nights'], inclusions: ['Guide', 'Hotel stay'] }),
    );
  });

  it('saves a complete package and goes back to the list', async () => {
    renderApp(<PackageEditor />);
    await userEvent.type(name(), 'Triund');
    await userEvent.type(screen.getByLabelText('Location'), 'McLeodganj');
    await userEvent.type(screen.getByLabelText(/^Duration/), '3 Days');
    fireEvent.change(screen.getByLabelText('Price per person (₹)'), { target: { value: '6500' } });
    await userEvent.type(dayTitle(1), 'Arrive');
    await userEvent.type(screen.getByLabelText('Day 1 details'), 'Check in');
    await userEvent.type(screen.getByLabelText('Included, one per line'), 'Guide{enter}  Meals  {enter}');
    await userEvent.click(screen.getByRole('button', { name: /add photo/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(projects.addProject).toHaveBeenCalledWith({
      title: 'Triund',
      location: 'McLeodganj',
      duration: '3 Days',
      price: 6500,
      image: 'https://cdn/new.jpg',
      itinerary: [{ title: 'Arrive', description: 'Check in' }],
      inclusions: ['Guide', 'Meals'],
    });
    expect(await screen.findByText('Package saved')).toBeInTheDocument();
    expect(router.push).toHaveBeenCalledWith('/packages');
  });

  it('goes straight to a quote with "Save and make a quote"', async () => {
    renderApp(<PackageEditor />);
    await userEvent.type(name(), 'Triund');
    await userEvent.type(dayTitle(1), 'Arrive');
    await userEvent.click(screen.getByRole('button', { name: 'Save and make a quote' }));
    await screen.findByText('Package saved');
    expect(router.push).toHaveBeenCalledWith('/packages/new1/quote');
  });

  it('drops days with no title, and treats a price of zero as no price', async () => {
    renderApp(<PackageEditor />);
    await userEvent.type(name(), 'Triund');
    await userEvent.type(dayTitle(1), 'Arrive');
    await userEvent.click(screen.getByRole('button', { name: 'Add day' }));
    fireEvent.change(screen.getByLabelText('Price per person (₹)'), { target: { value: '0' } });
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    const saved = projects.addProject.mock.lastCall?.[0];
    expect(saved.itinerary).toEqual([{ title: 'Arrive', description: '' }]);
    expect(saved.price).toBeUndefined();
  });

  it('adds days, and removes the right one', async () => {
    renderApp(<PackageEditor />);
    await userEvent.type(dayTitle(1), 'One');
    await userEvent.click(screen.getByRole('button', { name: 'Add day' }));
    await userEvent.type(dayTitle(2), 'Two');
    await userEvent.click(screen.getByRole('button', { name: 'Add day' }));
    await userEvent.type(dayTitle(3), 'Three');
    await userEvent.click(screen.getByRole('button', { name: 'Remove day 2' }));
    expect(dayTitle(1)).toHaveValue('One');
    expect(dayTitle(2)).toHaveValue('Three');
    expect(screen.queryByLabelText('Day 3 title')).not.toBeInTheDocument();
  });

  it('says so, and lets it be tried again, when saving fails', async () => {
    projects.addProject.mockRejectedValue(new Error('offline'));
    renderApp(<PackageEditor />);
    await userEvent.type(name(), 'Triund');
    await userEvent.type(dayTitle(1), 'Arrive');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText(/Could not save/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('warns before the tab is closed with unsaved edits, and stops warning after saving', async () => {
    renderApp(<PackageEditor />);
    const event = () => {
      const e = new Event('beforeunload', { cancelable: true });
      globalThis.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect(event()).toBe(false);
    await userEvent.type(name(), 'T');
    expect(event()).toBe(true);
    await userEvent.type(dayTitle(1), 'Arrive');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Package saved');
    expect(event()).toBe(false);
  });

  it('treats typing in the inclusions as an unsaved edit', async () => {
    renderApp(<PackageEditor />);
    await userEvent.type(screen.getByLabelText('Included, one per line'), 'x');
    const e = new Event('beforeunload', { cancelable: true });
    globalThis.dispatchEvent(e);
    expect(e.defaultPrevented).toBe(true);
  });

  it('reports a negative price as an error', async () => {
    renderApp(<PackageEditor />);
    await userEvent.type(name(), 'T');
    await userEvent.type(dayTitle(1), 'A');
    fireEvent.change(screen.getByLabelText('Price per person (₹)'), { target: { value: '-4' } });
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('The price can not be negative')).toBeInTheDocument();
    expect(projects.addProject).not.toHaveBeenCalled();
  });
});

describe('PackageEditor: an existing package', () => {
  beforeEach(() => {
    Object.assign(loader, { project: project({ image: 'https://cdn/old.jpg' }), isLoading: false, error: null });
    projects.addProject.mockReset();
    projects.updateProject.mockReset().mockResolvedValue(undefined);
    router.push.mockReset();
  });

  it('opens with the saved values', () => {
    renderApp(<PackageEditor id="p1" />);
    expect(screen.getByRole('heading', { level: 1, name: 'Edit package' })).toBeInTheDocument();
    expect(name()).toHaveValue('Triund Weekend Trek');
    expect(screen.getByLabelText('Price per person (₹)')).toHaveValue(6500);
    expect(dayTitle(2)).toHaveValue('Climb');
    expect(screen.getByLabelText('Included, one per line')).toHaveValue('Guide\nMeals');
    expect(screen.getByRole('button', { name: /photo https:\/\/cdn\/old\.jpg/ })).toBeInTheDocument();
  });

  it('opens a package that has no location or duration yet, with empty fields', () => {
    loader.project = project({ location: undefined, duration: undefined });
    renderApp(<PackageEditor id="p1" />);
    expect(screen.getByLabelText('Location')).toHaveValue('');
    expect(screen.getByLabelText(/^Duration/)).toHaveValue('');
  });

  it('updates the package instead of adding a new one', async () => {
    renderApp(<PackageEditor id="p1" />);
    await userEvent.type(name(), ' 2');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByText('Package saved');
    expect(projects.updateProject).toHaveBeenCalledWith('p1', expect.objectContaining({ title: 'Triund Weekend Trek 2' }));
    expect(projects.addProject).not.toHaveBeenCalled();
  });

  it('shows a skeleton while loading', () => {
    loader.isLoading = true;
    renderApp(<PackageEditor id="p1" />);
    expect(screen.getByRole('status', { name: 'Loading package' })).toBeInTheDocument();
  });

  it('says plainly when the package is gone or could not be loaded', () => {
    loader.project = undefined;
    const { unmount } = renderApp(<PackageEditor id="p1" />);
    expect(screen.getByRole('heading', { name: 'Package not found' })).toBeInTheDocument();
    unmount();
    loader.error = new Error('offline');
    renderApp(<PackageEditor id="p1" />);
    expect(screen.getByRole('heading', { name: 'Could not load this package' })).toBeInTheDocument();
    expect(within(document.body).getByRole('link', { name: 'Back to packages' })).toHaveAttribute('href', '/packages');
    expect(render).toBeDefined();
  });
});
