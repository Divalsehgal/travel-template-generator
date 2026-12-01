import type { ComponentProps, ReactNode } from 'react';
import { RowLink } from '../RowLink';

export const List = ({ className = '', ...p }: ComponentProps<'ul'>) => (
  <ul className={`m-0 list-none overflow-hidden rounded-md border border-line bg-surface p-0 ${className}`} {...p} />
);

/**
 * A row: optional thumbnail, a growing title block, then actions. Given `href`, the whole row is the link
 * (no separate "Open" button); the actions stay clickable above it.
 */
export function ListItem({
  thumb,
  title,
  meta,
  href,
  children,
}: {
  thumb?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  href?: string;
  children?: ReactNode;
}) {
  return (
    <li className="relative flex flex-wrap items-center gap-4 border-t border-line-subtle px-4 py-3 transition-colors duration-fast ease-standard first:border-t-0 hover:bg-canvas">
      {thumb}
      <div className="min-w-50 flex-1">
        <strong className="block text-sm font-medium">{href ? <RowLink href={href}>{title}</RowLink> : title}</strong>
        {meta && <span className="text-xs text-fg-subtle">{meta}</span>}
      </div>
      {children && <div className="relative z-10 flex items-center gap-2">{children}</div>}
    </li>
  );
}

const THUMB = 'size-10 flex-none rounded-md bg-subtle object-cover';
export const Thumb = ({ src }: { src?: string }) => (src ? <img className={THUMB} src={src} alt="" /> : <span className={THUMB} />);
