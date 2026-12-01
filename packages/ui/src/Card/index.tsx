import type { ComponentProps } from 'react';

export function Card({ className = '', ...p }: ComponentProps<'section'>) {
  return <section className={`rounded-md border border-line bg-surface p-5 ${className}`} {...p} />;
}
