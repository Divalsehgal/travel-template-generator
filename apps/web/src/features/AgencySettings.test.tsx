import { DEFAULT_AGENCY } from '@parao/quote';
import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { agency } from '@/test/fixtures';
import { renderApp } from '@/test/render';
import AgencySettings from './AgencySettings';

const state = { agency: agency(), loading: false, error: null as Error | null, save: vi.fn() };
vi.mock('../hooks/useAgency', () => ({ useAgency: () => state }));
vi.mock('../components/ImageUpload', () => ({
  default: (p: { onChange: (v: string) => void }) => <button onClick={() => p.onChange('https://cdn/logo.png')}>add logo</button>,
}));

describe('AgencySettings', () => {
  beforeEach(() => {
    Object.assign(state, { agency: agency(), loading: false, error: null });
    state.save.mockReset().mockResolvedValue(undefined);
  });

  it('shows what is saved, with no accessibility violations', async () => {
    const { container } = renderApp(<AgencySettings />);
    expect(screen.getByRole('heading', { level: 1, name: 'Agency' })).toBeInTheDocument();
    expect(screen.getByLabelText('Agency name')).toHaveValue('Himalayan Trails');
    expect(screen.getByLabelText('GST %')).toHaveValue(5);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows a skeleton while loading', () => {
    state.loading = true;
    renderApp(<AgencySettings />);
    expect(screen.getByRole('status', { name: 'Loading agency settings' })).toBeInTheDocument();
  });

  it('shows a real error with a way to reload', async () => {
    state.error = new Error('offline');
    const reload = vi.fn();
    vi.stubGlobal('location', { ...globalThis.location, reload });
    renderApp(<AgencySettings />);
    await userEvent.click(screen.getByRole('button', { name: 'Reload' }));
    expect(reload).toHaveBeenCalledOnce();
    vi.unstubAllGlobals();
  });

  it('saves the edited agency, including the logo, and says so', async () => {
    renderApp(<AgencySettings />);
    fireEvent.change(screen.getByLabelText('Agency name'), { target: { value: 'New Name' } });
    fireEvent.change(screen.getByLabelText('Phone'), { target: { value: '99999 88888' } });
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'new@trails.in' } });
    fireEvent.change(screen.getByLabelText('Website'), { target: { value: 'trails.in' } });
    fireEvent.change(screen.getByLabelText(/GSTIN/), { target: { value: '02ABCDE1234F1Z5' } });
    fireEvent.change(screen.getByLabelText('Brand colour'), { target: { value: '#112233' } });
    fireEvent.change(screen.getByLabelText('GST %'), { target: { value: '12' } });
    fireEvent.change(screen.getByLabelText('Advance %'), { target: { value: '30' } });
    fireEvent.change(screen.getByLabelText('Valid for (days)'), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText('Not included, one per line'), { target: { value: 'Tips' } });
    fireEvent.change(screen.getByLabelText('Terms, one per line'), { target: { value: 'No refunds' } });
    await userEvent.click(screen.getByRole('button', { name: /add logo/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(state.save).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'New Name',
        phone: '99999 88888',
        email: 'new@trails.in',
        website: 'trails.in',
        gstin: '02ABCDE1234F1Z5',
        color: '#112233',
        gstPct: 12,
        advancePct: 30,
        validDays: 10,
        exclusions: 'Tips',
        terms: 'No refunds',
        logo: 'https://cdn/logo.png',
      }),
    );
    expect(await screen.findByText('Agency settings saved')).toBeInTheDocument();
  });

  it('is not red before the first save attempt, then points at each problem', async () => {
    state.agency = { ...DEFAULT_AGENCY, name: '' };
    renderApp(<AgencySettings />);
    expect(screen.queryByText('Enter your agency name')).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } });
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByText('Enter your agency name')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument();
    expect(await screen.findByText('Fix the highlighted fields and save again')).toBeInTheDocument();
    expect(state.save).not.toHaveBeenCalled();
  });

  it('treats a cleared number as zero rather than breaking', async () => {
    renderApp(<AgencySettings />);
    fireEvent.change(screen.getByLabelText('GST %'), { target: { value: '' } });
    expect(screen.getByLabelText('GST %')).toHaveValue(0);
  });

  it('says so, and lets it be tried again, when saving fails', async () => {
    state.save.mockRejectedValue(new Error('offline'));
    renderApp(<AgencySettings />);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText(/Could not save/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeEnabled();
  });
});
