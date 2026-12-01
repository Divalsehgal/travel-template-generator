'use client';

import { MoreHorizontal } from 'lucide-react';
import Link from 'next/link';
import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';

const ITEM =
  'flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-sm border-0 bg-transparent px-2 text-left text-sm whitespace-nowrap no-underline focus-visible:outline-none aria-checked:font-medium';
// One tone or the other, never both: two text colours on one element resolve by stylesheet order, not by intent
const TONE = {
  neutral: 'text-fg hover:bg-subtle focus-visible:bg-subtle [&_svg]:text-fg-subtle',
  danger: 'text-danger-fg hover:bg-danger-bg focus-visible:bg-danger-bg [&_svg]:text-danger-fg',
};

const hideMenu = (el: HTMLElement) => el.closest<HTMLElement>('[popover]')?.hidePopover?.();

type ItemProps = { children: ReactNode; icon?: ReactNode; tone?: 'danger' } & (
  { href: string; onSelect?: never; checked?: never } | { href?: never; onSelect: () => void; checked?: boolean }
);

/** One choice in a Menu: an action, a link, or (with `checked`) one of a set such as a status. */
export function MenuItem({ children, icon, tone, href, onSelect, checked }: ItemProps) {
  const cls = `${ITEM} ${TONE[tone ?? 'neutral']}`;
  if (href) {
    return (
      <Link role="menuitem" href={href} className={cls} onClick={(e) => hideMenu(e.currentTarget)}>
        {icon}
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      role={checked === undefined ? 'menuitem' : 'menuitemradio'}
      aria-checked={checked}
      className={cls}
      onClick={(e) => {
        hideMenu(e.currentTarget);
        onSelect?.();
      }}
    >
      {icon}
      {children}
    </button>
  );
}

export const MenuSeparator = () => <hr className="my-1 border-line-subtle" />;

/** Arrow keys move between items, Home and End jump to the ends; Escape and clicking outside come from the popover. */
function moveFocus(e: KeyboardEvent<HTMLDivElement>) {
  const items = [...e.currentTarget.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
  const at = items.indexOf(document.activeElement as HTMLElement);
  const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  items.at(next % items.length)?.focus();
}

/**
 * Secondary actions behind one button, so a row or card shows its main action and nothing else.
 * Built on the browser's popover: it closes on Escape and on a click outside, and sits under its button.
 * Pass `trigger` to replace the "…" icon, for example with the current status.
 */
export function Menu({ label, trigger, children, className = '' }: { label: string; trigger?: ReactNode; children: ReactNode; className?: string }) {
  const id = `menu${useId().replaceAll(':', '')}`;
  const ref = useRef<HTMLDivElement>(null);

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={label}
        aria-haspopup="menu"
        // eslint-disable-next-line no-restricted-syntax -- the anchor name ties this button to its own menu, so it must be unique at runtime
        style={{ anchorName: `--${id}` }}
        className={`relative z-10 inline-flex h-8 min-w-8 cursor-pointer items-center justify-center gap-1 rounded-sm border-0 bg-transparent px-1.5 text-fg-muted hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-focus ${className}`}
      >
        {trigger ?? <MoreHorizontal size={16} aria-hidden="true" />}
      </button>
      <div
        ref={ref}
        id={id}
        popover="auto"
        role="menu"
        aria-label={label}
        onKeyDown={moveFocus}
        onToggle={(e) => {
          if ((e.nativeEvent as ToggleEvent).newState === 'open') ref.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus();
        }}
        tabIndex={-1}
        // eslint-disable-next-line no-restricted-syntax -- anchors the menu to its own button: under it, right edges aligned, flipped above when there is no room
        style={{ positionAnchor: `--${id}`, positionArea: 'bottom span-left', positionTryFallbacks: 'flip-block' }}
        className="inset-auto mt-1 min-w-44 rounded-md border border-line bg-surface p-1 text-fg shadow-pop"
      >
        {children}
      </div>
    </>
  );
}
