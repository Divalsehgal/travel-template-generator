import type { FaqItem } from '@/seo';

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="border-t border-line">
      {items.map((i) => (
        <details key={i.q} className="border-b border-line py-4">
          <summary className="cursor-pointer list-none font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">{i.q}</summary>
          <p className="mt-3 max-w-160 text-fg-muted">{i.a}</p>
        </details>
      ))}
    </div>
  );
}
