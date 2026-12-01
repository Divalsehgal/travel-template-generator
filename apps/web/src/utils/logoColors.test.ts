// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { logoColors, pickColors } from './logoColors';

const px = (r: number, g: number, b: number, a = 255, times = 1) => Array.from({ length: times }, () => [r, g, b, a]).flat();
const data = (...parts: number[][]) => new Uint8ClampedArray(parts.flat());

describe('pickColors', () => {
  it('returns the most common strong colours first', () => {
    expect(pickColors(data(px(200, 30, 30, 255, 5), px(20, 60, 200, 255, 9)), 2)).toEqual(['#143cc8', '#c81e1e']);
  });

  it('ignores transparent, white, black and grey pixels', () => {
    expect(pickColors(data(px(255, 255, 255, 255, 50), px(0, 0, 0, 255, 50), px(120, 120, 120, 255, 50), px(200, 30, 30, 0, 50)))).toEqual([]);
  });

  it('skips colours too light to sit behind white text', () => {
    expect(pickColors(data(px(255, 240, 120, 255, 20), px(20, 60, 200, 255, 2)))).toEqual(['#143cc8']);
  });

  it('merges near-identical shades into one suggestion', () => {
    expect(pickColors(data(px(20, 60, 200, 255, 5), px(24, 62, 204, 255, 4)))).toHaveLength(1);
  });
});

describe('logoColors', () => {
  afterEach(() => vi.unstubAllGlobals());
  const stubImage = (decode: () => Promise<void>) =>
    vi.stubGlobal(
      'Image',
      class {
        crossOrigin = '';
        src = '';
        decode = decode;
      },
    );

  it('reads the dominant colours of a loaded image', async () => {
    stubImage(() => Promise.resolve());
    const pixels = new Uint8ClampedArray(px(20, 60, 200, 255, 4));
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      drawImage: vi.fn(),
      getImageData: () => ({ data: pixels }),
    } as unknown as CanvasRenderingContext2D);
    expect(await logoColors('https://x/logo.png')).toEqual(['#143cc8']);
  });

  it('gives nothing when there is no canvas to read with', async () => {
    stubImage(() => Promise.resolve());
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    expect(await logoColors('https://x/logo.png')).toEqual([]);
  });

  it('gives nothing when the image can not be loaded or read', async () => {
    stubImage(() => Promise.reject(new Error('blocked')));
    expect(await logoColors('https://x/logo.png')).toEqual([]);
  });
});
