import { inr, type ProjectCreate } from '@parao/quote';
import { Check } from 'lucide-react';
import { Ridges } from '@/components/marketing/Ridges';

interface Props {
  draft: ProjectCreate;
  days: { key: number; title: string }[];
  included: number;
}

/** The package as the customer's quote will open it, redrawn on every keystroke, with what is still missing before it can be quoted. */
export default function PackagePreview({ draft, days, included }: Props) {
  const stops = days.filter((d) => d.title.trim());
  const steps = [
    { label: 'A trip name', done: !!draft.title.trim() },
    { label: 'A price per person', done: !!draft.price },
    { label: 'At least one day', done: stops.length > 0 },
    { label: 'A cover photo', done: !!draft.image },
  ];
  const left = steps.filter((s) => !s.done).length;

  return (
    <aside aria-label="Preview" className="flex flex-col gap-4 lg:sticky lg:top-6 lg:w-90 lg:flex-none">
      <div className="overflow-hidden rounded-lg border border-line bg-surface shadow-sheet">
        <div className="relative flex h-48 flex-col justify-end overflow-hidden bg-linear-to-b from-scene-top to-scene-mid p-5">
          {draft.image ? (
            <>
              <img src={draft.image} alt="" className="absolute inset-0 size-full object-cover" />
              {/* Keeps the white title readable on a bright photo */}
              <div className="absolute inset-0 bg-linear-to-t from-scene-top to-transparent" aria-hidden="true" />
            </>
          ) : (
            <>
              <span aria-hidden="true" className="absolute top-6 right-8 size-14 rounded-full bg-scene-glow" />
              <Ridges className="h-28" />
            </>
          )}
          <div className="relative">
            <p className="font-display text-xl/tight font-semibold text-on-scene">{draft.title.trim() || 'Your trip name'}</p>
            {draft.location && <p className="mt-1 text-sm text-on-scene-soft">{draft.location}</p>}
          </div>
        </div>
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm text-fg-muted">{draft.duration || `${stops.length || 'No'} ${stops.length === 1 ? 'day' : 'days'}`}</span>
            <span className="font-display text-lg font-semibold text-fg">
              {draft.price ? inr(draft.price) : '₹ —'}
              <span className="ml-1 font-text text-xs font-normal text-fg-subtle">per person</span>
            </span>
          </div>
          {stops.length > 0 && (
            <ol aria-label="Trail" className="flex flex-col">
              {stops.map((d, i) => (
                <li key={d.key} className="relative flex items-center gap-3 pb-3 last:pb-0">
                  {i < stops.length - 1 && <span aria-hidden="true" className="absolute top-3 bottom-0 left-1 w-px bg-line-strong" />}
                  <span aria-hidden="true" className={`relative size-2.5 flex-none rounded-full ${i === stops.length - 1 ? 'bg-accent' : 'bg-primary'}`} />
                  <span className="truncate text-sm text-fg">{d.title}</span>
                </li>
              ))}
            </ol>
          )}
          {included > 0 && <p className="text-sm text-fg-muted">{included} things included</p>}
        </div>
      </div>

      <div className="rounded-lg border border-line bg-surface p-5">
        <p className="font-display text-md font-semibold text-fg">{left ? `${left} to go before you quote` : 'Ready to quote'}</p>
        <ul className="mt-3 flex flex-col gap-2">
          {steps.map((s) => (
            <li key={s.label} className={`flex items-center gap-2 text-sm ${s.done ? 'text-fg' : 'text-fg-subtle'}`}>
              <span
                aria-hidden="true"
                className={`flex size-5 flex-none items-center justify-center rounded-full ${s.done ? 'bg-ok-bg text-ok-fg' : 'border border-dashed border-line-strong'}`}
              >
                {s.done && <Check size={12} strokeWidth={3} />}
              </span>
              {s.label}
              <span className="sr-only">{s.done ? ', done' : ', still to add'}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
