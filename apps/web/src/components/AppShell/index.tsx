'use client';

import { SkipLink } from '@parao/ui';
import { Building2, CreditCard, FileText, LayoutDashboard, Menu, PackageOpen } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAgency } from '../../hooks/useAgency';
import { useAuth } from '../../hooks/useAuth';
import AccountMenu from './AccountMenu';

const GROUPS = [
  {
    label: null,
    links: [
      { href: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard },
      { href: '/packages', label: 'Packages', Icon: PackageOpen },
      { href: '/quotes', label: 'Quotes', Icon: FileText },
    ],
  },
  {
    label: 'Workspace',
    links: [
      { href: '/settings', label: 'Agency profile', Icon: Building2 },
      { href: '/billing', label: 'Plan and billing', Icon: CreditCard },
    ],
  },
];

const hide = (e: React.MouseEvent<HTMLElement>) => e.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover?.();

/**
 * The signed-in frame: sends visitors without a session to /login, otherwise a sidebar and top bar on the
 * tinted frame, and the page on a white sheet. On a phone the sidebar becomes a sheet behind the menu button.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, signOut } = useAuth();
  const { agency } = useAgency();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) return <div className="min-h-screen bg-canvas" aria-busy="true" />;

  const name = user.displayName ?? user.email ?? 'P';
  const workspace = agency.name || 'Your agency';

  return (
    <div className="flex min-h-dvh bg-canvas text-fg lg:h-dvh lg:overflow-hidden">
      <SkipLink />
      <aside
        id="sidebar"
        popover="auto"
        className="flex-col gap-5 bg-canvas px-3 pt-2 pb-4 text-fg backdrop:bg-overlay/40 max-lg:inset-y-0 max-lg:right-auto max-lg:left-0 max-lg:h-dvh max-lg:w-72 max-lg:border-r max-lg:border-line max-lg:open:flex lg:static lg:flex lg:h-full lg:w-57 lg:shrink-0"
      >
        <Link
          href="/dashboard"
          aria-label={`${workspace} dashboard`}
          onClick={hide}
          className="flex items-center gap-2.5 rounded-md px-2 py-1 no-underline hover:bg-subtle"
        >
          {agency.logo ? (
            <img src={agency.logo} alt="" className="size-9 flex-none rounded-md bg-surface object-contain ring-1 ring-line" />
          ) : (
            <span
              className="grid size-9 flex-none place-items-center rounded-md text-md font-semibold text-on-primary"
              // eslint-disable-next-line no-restricted-syntax -- the agency's own brand colour
              style={{ background: agency.color }}
              aria-hidden="true"
            >
              {workspace.charAt(0).toUpperCase()}
            </span>
          )}
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold text-fg">{workspace}</span>
            <span className="text-xs text-fg-subtle">Powered by Parao</span>
          </span>
        </Link>
        <nav className="flex flex-col gap-5" aria-label="Main">
          {GROUPS.map(({ label, links }) => (
            <div key={label ?? 'main'} className="flex flex-col gap-0.5">
              {label && <span className="px-2 pb-1 text-xs text-fg-subtle">{label}</span>}
              {links.map(({ href, label: text, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={hide}
                  aria-current={path.startsWith(href) ? 'page' : undefined}
                  className="flex h-8 items-center gap-2.5 rounded-md px-2 text-sm text-fg-muted no-underline transition-colors duration-fast hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus aria-[current=page]:bg-active aria-[current=page]:font-medium aria-[current=page]:text-fg"
                >
                  <Icon size={16} aria-hidden="true" className="flex-none in-aria-[current=page]:text-accent-fg" />
                  {text}
                </Link>
              ))}
            </div>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center gap-2 px-3 lg:pr-4 lg:pl-1">
          <button
            type="button"
            popoverTarget="sidebar"
            aria-label="Menu"
            className="grid size-8 cursor-pointer place-items-center rounded-md border-0 bg-transparent text-fg-muted hover:bg-subtle hover:text-fg focus-visible:outline-2 focus-visible:outline-focus lg:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
          <div className="ml-auto flex items-center">
            <AccountMenu name={name} email={user.email ?? null} onSignOut={() => signOut()} />
          </div>
        </header>
        <main
          id="main"
          tabIndex={-1}
          className="min-w-0 flex-1 border-t border-line bg-surface focus:outline-none lg:mr-2 lg:mb-2 lg:overflow-y-auto lg:rounded-xl lg:border"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
