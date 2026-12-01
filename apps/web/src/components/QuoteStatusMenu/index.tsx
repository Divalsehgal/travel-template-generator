import type { QuoteStatus } from '@parao/quote';
import { Menu, MenuItem, StatusPill } from '@parao/ui';
import { Check, ChevronDown } from 'lucide-react';

const STATUSES: QuoteStatus[] = ['draft', 'sent', 'accepted', 'lost'];
const name = (s: QuoteStatus) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * The status pill is itself the control: click it to change the agent's own record of where a quote stands.
 * Customers only ever set it to accepted, from their link.
 */
export function QuoteStatusMenu({ value, onChange, label = 'Status' }: { value: QuoteStatus; onChange: (s: QuoteStatus) => void; label?: string }) {
  return (
    <Menu
      label={`${label}: ${name(value)}`}
      className="-ml-1.5"
      trigger={
        <>
          <StatusPill status={value} />
          <ChevronDown size={14} aria-hidden="true" />
        </>
      }
    >
      {STATUSES.map((s) => (
        <MenuItem
          key={s}
          checked={s === value}
          onSelect={() => s !== value && onChange(s)}
          icon={<Check size={16} aria-hidden="true" className={s === value ? 'visible' : 'invisible'} />}
        >
          {name(s)}
        </MenuItem>
      ))}
    </Menu>
  );
}
