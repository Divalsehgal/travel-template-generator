// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import getCroppedImg, { createImage, getRadianAngle, padImage, rotateSize } from './cropImage';

interface FakeContext {
  translate: ReturnType<typeof vi.fn>;
  rotate: ReturnType<typeof vi.fn>;
  scale: ReturnType<typeof vi.fn>;
  drawImage: ReturnType<typeof vi.fn>;
  clearRect: ReturnType<typeof vi.fn>;
}
interface FakeCanvas {
  width: number;
  height: number;
  ctx: FakeContext | null;
  getContext: () => FakeContext | null;
  toDataURL: ReturnType<typeof vi.fn>;
}

let canvases: FakeCanvas[] = [];
let contextAvailable: boolean[] = [];

const makeCanvas = (): FakeCanvas => {
  const available = contextAvailable.shift() ?? true;
  const ctx = available ? { translate: vi.fn(), rotate: vi.fn(), scale: vi.fn(), drawImage: vi.fn(), clearRect: vi.fn() } : null;
  const canvas: FakeCanvas = { width: 0, height: 0, ctx, getContext: () => ctx, toDataURL: vi.fn(() => 'data:image/png;base64,FAKE') };
  canvases.push(canvas);
  return canvas;
};

class FakeImage {
  static fail = false;
  width = 400;
  height = 200;
  private listeners: Record<string, () => void> = {};
  addEventListener(name: string, fn: () => void) {
    this.listeners[name] = fn;
  }
  setAttribute() {}
  set src(_value: string) {
    queueMicrotask(() => (FakeImage.fail ? this.listeners['error']?.() : this.listeners['load']?.()));
  }
}

describe('cropImage', () => {
  beforeEach(() => {
    canvases = [];
    contextAvailable = [];
    FakeImage.fail = false;
    vi.stubGlobal('Image', FakeImage);
    const real = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((tag: string) => (tag === 'canvas' ? makeCanvas() : real(tag))) as typeof document.createElement);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  describe('createImage', () => {
    it('resolves with the image once it has loaded', async () => {
      expect(await createImage('x.png')).toBeInstanceOf(FakeImage);
    });

    it('rejects when the image can not load', async () => {
      FakeImage.fail = true;
      await expect(createImage('broken.png')).rejects.toBeUndefined();
    });
  });

  describe('maths', () => {
    it('converts degrees to radians', () => {
      expect(getRadianAngle(180)).toBeCloseTo(Math.PI);
    });

    it('keeps the size when not rotated and swaps it at a quarter turn', () => {
      expect(rotateSize(400, 200, 0)).toEqual({ width: 400, height: 200 });
      const turned = rotateSize(400, 200, 90);
      expect(turned.width).toBeCloseTo(200);
      expect(turned.height).toBeCloseTo(400);
    });
  });

  describe('padImage', () => {
    it('adds transparent room on every side', async () => {
      const out = await padImage('x.png', 10);
      expect(canvases[0]?.width).toBe(480);
      expect(canvases[0]?.height).toBe(240);
      expect(canvases[0]?.ctx?.drawImage).toHaveBeenCalledWith(expect.any(FakeImage), 40, 20);
      expect(out).toBe('data:image/png;base64,FAKE');
    });

    it('defaults to ten percent', async () => {
      await padImage('x.png');
      expect(canvases[0]?.width).toBe(480);
    });

    it('hands the original back when there is no canvas to draw on', async () => {
      contextAvailable = [false];
      expect(await padImage('x.png')).toBe('x.png');
    });
  });

  describe('getCroppedImg', () => {
    const crop = { x: 10, y: 20, width: 300, height: 150 };

    it('crops to the chosen area and encodes it', async () => {
      const out = await getCroppedImg('x.png', crop, 0, { horizontal: false, vertical: false }, 'image/jpeg', 0.7);
      const [, cropped] = canvases;
      expect(cropped?.width).toBe(300);
      expect(cropped?.height).toBe(150);
      expect(cropped?.ctx?.drawImage).toHaveBeenCalledWith(canvases[0], 10, 20, 300, 150, 0, 0, 300, 150);
      expect(cropped?.toDataURL).toHaveBeenCalledWith('image/jpeg', 0.7);
      expect(out).toBe('data:image/png;base64,FAKE');
    });

    it('shrinks a crop wider than the limit, keeping the proportions', async () => {
      await getCroppedImg('x.png', { x: 0, y: 0, width: 2400, height: 1200 }, 0, undefined, 'image/png', 0.8, 1200);
      expect(canvases[1]?.width).toBe(1200);
      expect(canvases[1]?.height).toBe(600);
    });

    it('rotates and flips around the centre before cropping', async () => {
      await getCroppedImg('x.png', crop, 90, { horizontal: true, vertical: true });
      const main = canvases[0]?.ctx;
      expect(main?.rotate).toHaveBeenCalledWith(getRadianAngle(90));
      expect(main?.scale).toHaveBeenCalledWith(-1, -1);
    });

    it('does not flip unless asked to', async () => {
      await getCroppedImg('x.png', crop);
      expect(canvases[0]?.ctx?.scale).toHaveBeenCalledWith(1, 1);
    });

    it('gives null when the first canvas can not be drawn on', async () => {
      contextAvailable = [false];
      expect(await getCroppedImg('x.png', crop)).toBeNull();
    });

    it('gives null when the second canvas can not be drawn on', async () => {
      contextAvailable = [true, false];
      expect(await getCroppedImg('x.png', crop)).toBeNull();
    });
  });
});
