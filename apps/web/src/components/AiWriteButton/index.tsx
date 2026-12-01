'use client';

import { AI_INPUT, type AiField } from '@parao/quote';
import { Button, useToast } from '@parao/ui';
import { Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useAiWrite } from '@/hooks/useAiWrite';

interface Props {
  field: AiField;
  /** The field's visible label, so each button on a screen has its own name */
  label: string;
  value: string;
  onChange: (value: string) => void;
  context?: { trip?: string; location?: string };
}

const NOTE = 'text-xs text-fg-subtle';

/**
 * Turns the few words in a field into guest-ready text. The result replaces the text with an Undo,
 * and is dropped if the agent kept typing meanwhile, so it never overwrites newer words.
 */
export default function AiWriteButton({ field, label, value, onChange, context }: Props) {
  const { enabled, left, pro, write } = useAiWrite();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const latest = useRef(value);
  useEffect(() => {
    latest.current = value;
  }, [value]);

  if (!enabled) return null;

  const go = async () => {
    const sent = value;
    setBusy(true);
    try {
      const text = await write(field, sent, context);
      if (latest.current !== sent) return; // the agent kept typing: their words win
      onChange(text);
      toast('Written with AI', 'success', { label: 'Undo', onClick: () => onChange(sent) });
    } catch (e) {
      toast((e as Error).message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="flex items-center gap-2">
      {left === 0 ? (
        <>
          <span className={NOTE}>No rewrites left today</span>
          {!pro && (
            <Link href="/billing/" className="text-xs text-fg underline underline-offset-2">
              Go Pro for 100 a day
            </Link>
          )}
        </>
      ) : (
        left !== null && <span className={NOTE}>{left} left today</span>
      )}
      <Button
        size="sm"
        variant="ghost"
        loading={busy}
        // Not disabled at zero: a count from yesterday must not block today, and the server answers 429 anyway
        disabled={value.trim().length < AI_INPUT.min}
        aria-label={`Write with AI: ${label}`}
        onClick={go}
      >
        {!busy && <Sparkles size={12} aria-hidden="true" />}
        Write with AI
      </Button>
    </span>
  );
}
