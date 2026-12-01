'use client';

import { LogOut } from 'lucide-react';
import ThemeToggle from '../ThemeToggle';

const ITEM =
  'flex h-8 w-full cursor-pointer items-center gap-2.5 rounded-sm border-0 bg-transparent px-2 text-left text-sm text-fg hover:bg-subtle focus-visible:bg-subtle focus-visible:outline-none';

/** The account button at the top right: who is signed in, the theme and sign out. */
export default function AccountMenu({ name, email, onSignOut }: { name: string; email: string | null; onSignOut: () => void }) {
  return (
    <>
      <button
        type="button"
        popoverTarget="account-menu"
        aria-label="Account"
        className="grid size-8 cursor-pointer place-items-center rounded-full border-0 bg-active text-xs font-semibold text-fg hover:ring-1 hover:ring-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        {name.charAt(0).toUpperCase()}
      </button>
      <div
        id="account-menu"
        popover="auto"
        className="top-12 right-2 bottom-auto left-auto w-64 rounded-lg border border-line bg-surface p-1 text-fg shadow-pop"
      >
        <div className="flex flex-col px-2 pt-1.5 pb-2">
          <span className="truncate text-sm font-medium">{name}</span>
          {email && email !== name && <span className="truncate text-xs text-fg-subtle">{email}</span>}
        </div>
        <hr className="my-1 border-line-subtle" />
        <div className="flex h-10 items-center justify-between px-2 text-sm">
          Theme
          <ThemeToggle />
        </div>
        <hr className="my-1 border-line-subtle" />
        <button type="button" onClick={onSignOut} className={ITEM}>
          <LogOut size={16} aria-hidden="true" className="text-fg-subtle" />
          Sign out
        </button>
      </div>
    </>
  );
}
