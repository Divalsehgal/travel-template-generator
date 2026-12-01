'use client';

import { useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
import { Button, useToast } from '@parao/ui';
import ImageCropper from '../ImageCropper';

interface Props {
  value?: string;
  onChange: (url: string) => void;
  label?: string;
  aspect?: number;
  format?: string;
  maxWidth?: number;
  padding?: number;
}

/** Pick, crop, then upload to Cloudinary. The document only ever stores the returned URL. */
export default function ImageUpload({ value, onChange, label = 'Add photo', aspect = 4 / 3, format = 'image/jpeg', maxWidth = 1200, padding = 0 }: Props) {
  const [preview, setPreview] = useState(value || '');
  const [source, setSource] = useState('');
  const [cropping, setCropping] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toast = useToast();

  const pick = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) return toast('Please choose an image file', 'error');
    const reader = new FileReader();
    reader.onload = () => {
      setSource(String(reader.result));
      setCropping(true);
    };
    reader.readAsDataURL(file);
  };

  const upload = async (cropped: string) => {
    setCropping(false);
    setPreview(cropped);
    setBusy(true);
    try {
      const body = new FormData();
      body.append('file', cropped); // a data URL is accepted as is
      body.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? '');
      const res = await fetch(`https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`, { method: 'POST', body });
      if (!res.ok) throw new Error(`Cloudinary ${res.status}: ${await res.text()}`);
      onChange((await res.json()).secure_url);
    } catch (error) {
      console.error('Image upload failed:', error);
      toast('Could not upload the photo. Check your connection and try again.', 'error');
      setPreview(value || '');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      {cropping && (
        <ImageCropper
          imageSrc={source}
          aspect={aspect}
          format={format}
          maxWidth={maxWidth}
          padding={padding}
          onCropComplete={upload}
          onCancel={() => setCropping(false)}
        />
      )}
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => pick(e.target.files?.[0])} />

      {preview ? (
        <div className="flex flex-col items-start gap-2">
          {/* eslint-disable-next-line no-restricted-syntax -- the crop shape is chosen by the caller at runtime */}
          <img className="max-h-55 max-w-full rounded-lg border border-line object-cover" src={preview} alt="" style={{ aspectRatio: aspect }} />
          <div className="flex gap-2">
            <Button onClick={() => input.current?.click()} disabled={busy}>
              {busy ? 'Uploading' : 'Change'}
            </Button>
            <Button
              variant="ghost"
              disabled={busy}
              onClick={() => {
                setPreview('');
                onChange('');
                if (input.current) input.current.value = '';
              }}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong bg-canvas p-8 font-text text-sm text-fg-muted transition-colors duration-fast ease-standard enabled:hover:border-fg enabled:hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
          onClick={() => input.current?.click()}
          disabled={busy}
        >
          <ImagePlus size={20} /> {label}
        </button>
      )}
    </div>
  );
}
