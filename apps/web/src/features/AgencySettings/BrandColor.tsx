'use client';

import { DEFAULT_AGENCY } from '@parao/quote';
import { brandPresets } from '@parao/tokens';
import { Button, FieldGroup, Input } from '@parao/ui';
import { useEffect, useState } from 'react';
import { logoColors } from '@/utils/logoColors';

function Swatches({ colors, value, onPick }: { colors: readonly string[]; value: string; onPick: (c: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          className="size-8 cursor-pointer rounded-full border-2 border-surface ring-1 ring-line aria-pressed:ring-2 aria-pressed:ring-fg"
          // eslint-disable-next-line no-restricted-syntax -- a swatch of the agency's own brand colour
          style={{ background: c }}
          aria-label={`Use ${c}`}
          aria-pressed={c === value.toLowerCase()}
          onClick={() => onPick(c)}
        />
      ))}
    </div>
  );
}

/** The agency's brand colour: pick, type, take one from the logo, or go back to the default. */
export default function BrandColor({ value, logo, onChange }: { value: string; logo?: string; onChange: (c: string) => void }) {
  const [fromLogo, setFromLogo] = useState<string[]>([]);

  useEffect(() => {
    let live = true;
    if (!logo) return;
    void logoColors(logo).then((c) => live && setFromLogo(c));
    return () => {
      live = false;
    };
  }, [logo]);

  return (
    <FieldGroup label="Brand colour">
      <div className="flex items-center gap-3">
        <Input type="color" aria-label="Pick a brand colour" value={value} onChange={(e) => onChange(e.target.value)} />
        {value !== DEFAULT_AGENCY.color && (
          <Button variant="ghost" onClick={() => onChange(DEFAULT_AGENCY.color)}>
            Reset to default
          </Button>
        )}
      </div>
      {logo && fromLogo.length > 0 && (
        <>
          <p className="mt-3 mb-2 text-xs text-fg-subtle">From your logo</p>
          <Swatches colors={fromLogo} value={value} onPick={onChange} />
        </>
      )}
      <p className="mt-3 mb-2 text-xs text-fg-subtle">Suggestions</p>
      <Swatches colors={brandPresets} value={value} onPick={onChange} />
    </FieldGroup>
  );
}
