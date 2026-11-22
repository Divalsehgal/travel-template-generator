import type { QuoteStatus } from '@parao/quote';
import { Select } from '@parao/ui';

const STATUSES: QuoteStatus[] = ['draft', 'sent', 'accepted', 'lost'];

/** The agent's own record of where a quote stands. Customers only ever set it to accepted, from their link. */
export function QuoteStatusSelect({ value, onChange, label = 'Status' }: { value: QuoteStatus; onChange: (s: QuoteStatus) => void; label?: string }) {
  return (
    <Select style={{ width: 128 }} value={value} onChange={(e) => onChange(e.target.value as QuoteStatus)} aria-label={label}>
      {STATUSES.map((s) => (
        <option key={s} value={s}>
          {s.charAt(0).toUpperCase() + s.slice(1)}
        </option>
      ))}
    </Select>
  );
}
