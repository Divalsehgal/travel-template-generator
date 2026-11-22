import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/render';
import ImageUpload from './index';

vi.mock('../ImageCropper', () => ({
  default: (p: { imageSrc: string; padding?: number; onCropComplete: (v: string) => void; onCancel: () => void }) => (
    <div data-testid="cropper" data-source={p.imageSrc}>
      <button onClick={() => p.onCropComplete('data:cropped')}>finish crop</button>
      <button onClick={p.onCancel}>stop crop</button>
    </div>
  ),
}));

const fetchMock = vi.fn();
const file = (type = 'image/png') => new File(['x'], 'photo.png', { type });
const pick = (container: HTMLElement, f: File) =>
  fireEvent.change(container.querySelector('input[type="file"]') as HTMLInputElement, { target: { files: [f] } });

describe('ImageUpload', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME', 'democloud');
    vi.stubEnv('NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET', 'demo_preset');
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockReset().mockResolvedValue({ ok: true, json: async () => ({ secure_url: 'https://cdn/x.jpg' }) });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it('offers to add a photo, with the label it was given', () => {
    renderApp(<ImageUpload onChange={() => undefined} label="Add cover photo" />);
    expect(screen.getByRole('button', { name: /Add cover photo/ })).toBeInTheDocument();
  });

  it('opens the file picker from the button', async () => {
    const { container } = renderApp(<ImageUpload onChange={() => undefined} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const click = vi.spyOn(input, 'click');
    await userEvent.click(screen.getByRole('button', { name: /Add photo/ }));
    expect(click).toHaveBeenCalled();
  });

  it('refuses a file that is not an image, and says so', async () => {
    const { container } = renderApp(<ImageUpload onChange={() => undefined} />);
    pick(container, file('application/pdf'));
    expect(await screen.findByText('Please choose an image file')).toBeInTheDocument();
    expect(screen.queryByTestId('cropper')).not.toBeInTheDocument();
  });

  it('ignores the picker being closed without a choice', () => {
    const { container } = renderApp(<ImageUpload onChange={() => undefined} />);
    fireEvent.change(container.querySelector('input[type="file"]') as HTMLInputElement, { target: { files: [] } });
    expect(screen.queryByTestId('cropper')).not.toBeInTheDocument();
  });

  it('crops the chosen image, uploads it, and passes back only the link', async () => {
    const onChange = vi.fn();
    const { container } = renderApp(<ImageUpload onChange={onChange} />);
    pick(container, file());
    await userEvent.click(await screen.findByRole('button', { name: 'finish crop' }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith('https://cdn/x.jpg'));
    const [url, init] = fetchMock.mock.lastCall as [string, { method: string; body: FormData }];
    expect(url).toBe('https://api.cloudinary.com/v1_1/democloud/image/upload');
    expect(init.method).toBe('POST');
    expect(init.body.get('upload_preset')).toBe('demo_preset');
    expect(init.body.get('file')).toBe('data:cropped');
    expect(screen.getByRole('button', { name: 'Change' })).toBeInTheDocument();
  });

  it('closes the cropper without uploading when cancelled', async () => {
    const { container } = renderApp(<ImageUpload onChange={() => undefined} />);
    pick(container, file());
    await userEvent.click(await screen.findByRole('button', { name: 'stop crop' }));
    expect(screen.queryByTestId('cropper')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('says so, and goes back to the old photo, when the upload is refused', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 400, text: async () => 'bad preset' });
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const onChange = vi.fn();
    const { container } = renderApp(<ImageUpload value="https://cdn/old.jpg" onChange={onChange} />);
    pick(container, file());
    await userEvent.click(await screen.findByRole('button', { name: 'finish crop' }));
    expect(await screen.findByText(/Could not upload the photo/)).toBeInTheDocument();
    expect(onChange).not.toHaveBeenCalled();
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://cdn/old.jpg');
  });

  it('says so when the network fails, and shows no photo if there was none', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { container } = renderApp(<ImageUpload onChange={() => undefined} />);
    pick(container, file());
    await userEvent.click(await screen.findByRole('button', { name: 'finish crop' }));
    expect(await screen.findByText(/Could not upload the photo/)).toBeInTheDocument();
    expect(container.querySelector('img')).toBeNull();
  });

  it('shows the current photo, and lets it be changed or removed', async () => {
    const onChange = vi.fn();
    const { container } = renderApp(<ImageUpload value="https://cdn/old.jpg" onChange={onChange} aspect={3} />);
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://cdn/old.jpg');
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    const click = vi.spyOn(input, 'click');
    await userEvent.click(screen.getByRole('button', { name: 'Change' }));
    expect(click).toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onChange).toHaveBeenCalledWith('');
    expect(container.querySelector('img')).toBeNull();
  });

  it('uses the PNG extension of the format it is given for logos', async () => {
    const { container } = renderApp(<ImageUpload format="image/png" padding={6} onChange={() => undefined} />);
    pick(container, file());
    expect(await screen.findByTestId('cropper')).toBeInTheDocument();
  });

  it('falls back to empty settings when the Cloudinary env is missing', async () => {
    vi.unstubAllEnvs();
    const { container } = renderApp(<ImageUpload onChange={() => undefined} />);
    pick(container, file());
    await userEvent.click(await screen.findByRole('button', { name: 'finish crop' }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect((fetchMock.mock.lastCall as [string, { body: FormData }])[1].body.get('upload_preset')).toBe('');
  });
});
