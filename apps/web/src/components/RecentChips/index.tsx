import { lines } from '@parao/quote';

interface Props {
  /** What the values are, for the group's name: "Recent location" */
  label: string;
  values: string[] | undefined;
  current: string;
  /** value: a chip replaces the field. line: a chip adds its line to a one-per-line list. */
  mode: 'value' | 'line';
  /** Called with the field's new full text */
  onPick: (next: string) => void;
}

/** Tap-to-fill suggestions from what this agent typed before. Chips already in the field are left out. */
export default function RecentChips({ label, values = [], current, mode, onPick }: Props) {
  const present = new Set((mode === 'line' ? lines(current) : [current.trim()]).map((v) => v.toLowerCase()));
  const chips = values.filter((v) => !present.has(v.toLowerCase()));
  if (chips.length === 0) return null;

  const pick = (v: string) => onPick(mode === 'line' && current.trim() ? `${current.trimEnd()}\n${v}` : v);
  return (
    <div role="group" aria-label={`Recent ${label}`} className="flex flex-wrap gap-1.5">
      {chips.map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => pick(v)}
          className="h-6 max-w-full cursor-pointer truncate rounded-full border border-line bg-surface px-2.5 text-xs text-fg-muted hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-focus"
        >
          {v}
        </button>
      ))}
    </div>
  );
}
