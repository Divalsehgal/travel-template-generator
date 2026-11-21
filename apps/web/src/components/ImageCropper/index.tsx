'use client';

import { useCallback, useEffect, useState } from 'react';
import Cropper, { type Area, type Point } from 'react-easy-crop';
import { Check, ZoomIn, ZoomOut } from 'lucide-react';
import { Button } from '@parao/ui';
import getCroppedImg, { padImage } from '../../utils/cropImage';
import styles from './styles.module.scss';

interface Props {
  imageSrc: string;
  onCropComplete: (croppedImage: string) => void;
  onCancel: () => void;
  /** width / height, for example 3 for a wide banner or 1 for a logo */
  aspect?: number;
  format?: string;
  maxWidth?: number;
  /** Transparent breathing room added around the image, in percent. Useful for logos only. */
  padding?: number;
}

export default function ImageCropper({ imageSrc, onCropComplete, onCancel, aspect = 1, format = 'image/png', maxWidth = 1200, padding = 0 }: Props) {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [area, setArea] = useState<Area | null>(null);
  const [saving, setSaving] = useState(false);
  const [padded, setPadded] = useState('');

  useEffect(() => {
    if (padding <= 0) return;
    let live = true;
    padImage(imageSrc, padding)
      .then((s) => live && setPadded(s))
      .catch(() => setPadded(''));
    return () => {
      live = false;
    };
  }, [imageSrc, padding]);
  const source = padding > 0 && padded ? padded : imageSrc;

  const onArea = useCallback((_: Area, pixels: Area) => setArea(pixels), []);

  const save = async () => {
    if (!area) return;
    setSaving(true);
    try {
      const out = await getCroppedImg(source, area, 0, { horizontal: false, vertical: false }, format, 0.8, maxWidth);
      if (out) onCropComplete(out);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-label="Crop photo">
      <div className={styles.dialog}>
        <div className={styles.stage}>
          <Cropper image={source} crop={crop} zoom={zoom} aspect={aspect} onCropChange={setCrop} onCropComplete={onArea} onZoomChange={setZoom} />
        </div>
        <div className={styles.zoom}>
          <ZoomOut size={16} />
          <input type="range" min={1} max={3} step={0.1} value={zoom} aria-label="Zoom" onChange={(e) => setZoom(Number(e.target.value))} />
          <ZoomIn size={16} />
        </div>
        <div className={styles.actions}>
          <Button onClick={onCancel} disabled={saving}>
            Cancel
          </Button>
          <Button variant="primary" onClick={save} disabled={saving}>
            <Check size={16} /> {saving ? 'Saving' : 'Crop and save'}
          </Button>
        </div>
      </div>
    </div>
  );
}
