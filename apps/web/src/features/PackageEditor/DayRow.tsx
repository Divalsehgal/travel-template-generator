import { Button, Field, Input, Textarea } from '@parao/ui';
import { Trash2 } from 'lucide-react';
import { useEffect, useRef } from 'react';
import AiWriteButton from '@/components/AiWriteButton';

export interface Day {
  /** A client-only id, so rows keep their identity when one above is removed */
  key: number;
  title: string;
  description: string;
}

interface Props {
  day: Day;
  position: number;
  /** The final stop of the trail, drawn in saffron like the logo's end dot */
  last: boolean;
  /** Set on a day just added, so typing goes straight into its title */
  focus?: boolean;
  onChange: (patch: Partial<Day>) => void;
  onRemove: () => void;
  /** The trip this day belongs to, which Write with AI may use as context but never as new facts */
  context?: { trip?: string; location?: string };
}

/** One stop on the itinerary trail: a numbered marker, then the day's title and detail. */
export default function DayRow({ day, position, last, focus, onChange, onRemove, context }: Props) {
  const detailsLabel = `Day ${position} details`;
  const title = useRef<HTMLInputElement>(null);
  // On a click, not on page load, so moving focus here never surprises a screen reader
  useEffect(() => {
    if (focus) title.current?.focus();
  }, [focus]);
  return (
    <li className="relative flex gap-4 pb-4">
      {/* The line to the next stop; the Add day marker below continues it */}
      <span aria-hidden="true" className="absolute top-9 bottom-0 left-4 w-px bg-line-strong" />
      <span
        aria-hidden="true"
        className={`relative flex size-8 flex-none items-center justify-center rounded-full font-display text-sm font-semibold ${last ? 'bg-accent text-on-accent' : 'bg-primary text-on-primary'}`}
      >
        {position}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-3 rounded-lg border border-line bg-canvas p-4">
        <div className="flex items-end gap-2">
          <div className="min-w-0 flex-1">
            <Field label={`Day ${position} title`}>
              <Input ref={title} value={day.title} placeholder="Arrive in Manali" onChange={(e) => onChange({ title: e.target.value })} />
            </Field>
          </div>
          <Button variant="ghost" onClick={onRemove} aria-label={`Remove day ${position}`}>
            <Trash2 size={16} aria-hidden="true" />
          </Button>
        </div>
        <Field
          label={detailsLabel}
          action={
            <AiWriteButton
              field="dayDetails"
              label={detailsLabel}
              value={day.description}
              onChange={(description) => onChange({ description })}
              context={context}
            />
          }
        >
          <Textarea
            rows={3}
            value={day.description}
            placeholder="A few words is enough: rohtang snow point, lunch at marhi"
            onChange={(e) => onChange({ description: e.target.value })}
          />
        </Field>
      </div>
    </li>
  );
}
