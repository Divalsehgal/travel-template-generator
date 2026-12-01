const hex = (n: number) => n.toString(16).padStart(2, '0');
const lum = ([r, g, b]: number[]) => 0.2126 * (r / 255) ** 2.2 + 0.7152 * (g / 255) ** 2.2 + 0.0722 * (b / 255) ** 2.2;
// Brand colour sits behind white text and on white paper, so it has to be dark enough for both (about 3:1 against white).
const readable = (rgb: number[]) => 1.05 / (lum(rgb) + 0.05) >= 3;

/** The most common strong colours in RGBA pixel data. Skips transparent, grey, white and black pixels, which are background not brand. */
export function pickColors(data: Uint8ClampedArray, count = 3): string[] {
  const buckets = new Map<number, { n: number; rgb: number[] }>();
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a < 200 || Math.max(r, g, b) - Math.min(r, g, b) < 40) continue;
    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const bucket = buckets.get(key) ?? { n: 0, rgb: [0, 0, 0] };
    bucket.n++;
    bucket.rgb = bucket.rgb.map((v, c) => v + data[i + c]);
    buckets.set(key, bucket);
  }
  const picked: number[][] = [];
  for (const { n, rgb } of [...buckets.values()].sort((x, y) => y.n - x.n)) {
    const avg = rgb.map((v) => Math.round(v / n));
    const distinct = picked.every((p) => Math.hypot(p[0] - avg[0], p[1] - avg[1], p[2] - avg[2]) > 60);
    if (readable(avg) && distinct) picked.push(avg);
    if (picked.length === count) break;
  }
  return picked.map(([r, g, b]) => `#${hex(r)}${hex(g)}${hex(b)}`);
}

/** Dominant brand colours of an image, or none if it can not be read (blocked by CORS, not an image). */
export async function logoColors(url: string, count = 3): Promise<string[]> {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return [];
    ctx.drawImage(img, 0, 0, 64, 64);
    return pickColors(ctx.getImageData(0, 0, 64, 64).data, count);
  } catch {
    return [];
  }
}
