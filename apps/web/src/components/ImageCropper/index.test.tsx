import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from '@/test/axe';
import { renderApp as render } from '@/test/render';
import ImageCropper from './index';

const utils = vi.hoisted(() => ({ getCroppedImg: vi.fn(), padImage: vi.fn() }));
vi.mock('../../utils/cropImage', () => ({ default: utils.getCroppedImg, padImage: utils.padImage }));
vi.mock('react-easy-crop', () => ({
  default: (p: {
    image: string;
    zoom: number;
    aspect: number;
    onCropChange: (c: object) => void;
    onZoomChange: (z: number) => void;
    onCropComplete: (a: object, b: object) => void;
  }) => (
    <div data-testid="cropper" data-image={p.image} data-zoom={p.zoom} data-aspect={p.aspect}>
      <button onClick={() => p.onCropComplete({}, { x: 1, y: 2, width: 300, height: 100 })}>select area</button>
      <button onClick={() => p.onCropChange({ x: 5, y: 5 })}>move</button>
      <button onClick={() => p.onZoomChange(2)}>zoom in</button>
    </div>
  ),
}));

const props = () => ({ imageSrc: 'data:original', onCropComplete: vi.fn(), onCancel: vi.fn() });

describe('ImageCropper', () => {
  beforeEach(() => {
    utils.getCroppedImg.mockReset().mockResolvedValue('data:cropped');
    utils.padImage.mockReset().mockResolvedValue('data:padded');
  });

  it('is a labelled dialog around the cropper, with no accessibility violations', async () => {
    const { container } = render(<ImageCropper {...props()} />);
    expect(screen.getByRole('dialog', { name: 'Crop photo' })).toBeInTheDocument();
    expect(screen.getByTestId('cropper')).toHaveAttribute('data-image', 'data:original');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('crops the chosen area and hands the result back', async () => {
    const p = props();
    render(<ImageCropper {...p} aspect={3} format="image/jpeg" maxWidth={800} />);
    expect(screen.getByTestId('cropper')).toHaveAttribute('data-aspect', '3');
    await userEvent.click(screen.getByRole('button', { name: 'select area' }));
    await userEvent.click(screen.getByRole('button', { name: /Crop and save/ }));
    expect(utils.getCroppedImg).toHaveBeenCalledWith(
      'data:original',
      { x: 1, y: 2, width: 300, height: 100 },
      0,
      { horizontal: false, vertical: false },
      'image/jpeg',
      0.8,
      800,
    );
    await waitFor(() => expect(p.onCropComplete).toHaveBeenCalledWith('data:cropped'));
  });

  it('does nothing when saving before an area exists', async () => {
    const p = props();
    render(<ImageCropper {...p} />);
    await userEvent.click(screen.getByRole('button', { name: /Crop and save/ }));
    expect(utils.getCroppedImg).not.toHaveBeenCalled();
    expect(p.onCropComplete).not.toHaveBeenCalled();
  });

  it('hands nothing back when the crop produces no image', async () => {
    utils.getCroppedImg.mockResolvedValue(null);
    const p = props();
    render(<ImageCropper {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'select area' }));
    await userEvent.click(screen.getByRole('button', { name: /Crop and save/ }));
    await waitFor(() => expect(screen.getByRole('button', { name: /Crop and save/ })).toBeEnabled());
    expect(p.onCropComplete).not.toHaveBeenCalled();
  });

  it('says so, and keeps the dialog usable, when cropping throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    utils.getCroppedImg.mockRejectedValue(new Error('bad image'));
    const p = props();
    render(<ImageCropper {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'select area' }));
    await userEvent.click(screen.getByRole('button', { name: /Crop and save/ }));
    expect(await screen.findByText(/Could not crop this photo/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Crop and save/ })).toBeEnabled();
    expect(p.onCropComplete).not.toHaveBeenCalled();
  });

  it('cancels', async () => {
    const p = props();
    render(<ImageCropper {...p} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(p.onCancel).toHaveBeenCalledOnce();
  });

  it('follows the zoom slider and the cropper’s own zoom and position', async () => {
    render(<ImageCropper {...props()} />);
    const cropper = screen.getByTestId('cropper');
    expect(cropper).toHaveAttribute('data-zoom', '1');
    await userEvent.click(screen.getByRole('button', { name: 'zoom in' }));
    expect(cropper).toHaveAttribute('data-zoom', '2');
    await userEvent.click(screen.getByRole('button', { name: 'move' }));
    fireEvent.change(screen.getByRole('slider', { name: 'Zoom' }), { target: { value: '2.5' } });
    expect(cropper).toHaveAttribute('data-zoom', '2.5');
  });

  it('pads the image first when asked, for logos', async () => {
    render(<ImageCropper {...props()} padding={10} />);
    await waitFor(() => expect(screen.getByTestId('cropper')).toHaveAttribute('data-image', 'data:padded'));
    expect(utils.padImage).toHaveBeenCalledWith('data:original', 10);
  });

  it('uses the original image when padding fails, and never pads by default', async () => {
    utils.padImage.mockRejectedValue(new Error('no canvas'));
    render(<ImageCropper {...props()} padding={10} />);
    await waitFor(() => expect(utils.padImage).toHaveBeenCalled());
    expect(screen.getByTestId('cropper')).toHaveAttribute('data-image', 'data:original');
    utils.padImage.mockClear();
    render(<ImageCropper {...props()} />);
    expect(utils.padImage).not.toHaveBeenCalled();
  });

  it('ignores a padded image that arrives after it has gone', async () => {
    let resolve: (v: string) => void = () => undefined;
    utils.padImage.mockReturnValue(new Promise<string>((r) => (resolve = r)));
    const { unmount } = render(<ImageCropper {...props()} padding={10} />);
    unmount();
    await act(async () => resolve('data:late'));
    expect(utils.padImage).toHaveBeenCalledOnce();
  });
});
