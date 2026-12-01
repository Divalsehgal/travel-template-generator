'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { chooseTheme, storedTheme, subscribeTheme, type ThemeChoice } from '@/lib/theme';

const OPTIONS: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

/** Light, dark or follow the system, as three radios. The server renders "system", and the browser corrects it after load. */
export default function ThemeToggle() {
  const choice = useSyncExternalStore(subscribeTheme, storedTheme, (): ThemeChoice => 'system');

  return (
    <div role="radiogroup" aria-label="Theme" className="flex gap-0.5 rounded-md bg-subtle p-0.5">
      {OPTIONS.map(({ value, label, Icon }) => (
        <label
          key={value}
          title={label}
          className="grid size-7 cursor-pointer place-items-center rounded-sm text-fg-subtle transition-colors duration-fast hover:text-fg has-checked:bg-surface has-checked:text-fg has-checked:ring-1 has-checked:ring-line has-focus-visible:outline-2 has-focus-visible:outline-focus"
        >
          <input type="radio" name="theme" value={value} checked={choice === value} onChange={() => chooseTheme(value)} className="sr-only" />
          <Icon size={14} aria-hidden="true" />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </div>
  );
}
