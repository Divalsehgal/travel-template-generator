import type { Agency } from '@parao/quote';
import { contrast } from '@parao/tokens';
import { Globe, Mail, Phone } from 'lucide-react';

/** The agency as the customer sees it at the top of a quote; follows the form as it is edited. */
export default function BrandPreview({ agency }: { agency: Agency }) {
  // eslint-disable-next-line no-restricted-syntax -- black or white text, whichever reads better on the agency colour
  const ink = contrast(agency.color, '#ffffff') >= contrast(agency.color, '#000000') ? '#ffffff' : '#000000';
  const contacts = [
    { Icon: Phone, text: agency.phone },
    { Icon: Mail, text: agency.email },
    { Icon: Globe, text: agency.website },
  ].filter((c) => c.text);

  return (
    <div
      className="mb-2 overflow-hidden rounded-xl ring-1 ring-line transition-colors duration-fast"
      // eslint-disable-next-line no-restricted-syntax -- the agency's own brand colour, live as they pick it
      style={{ background: agency.color, color: ink }}
      role="img"
      aria-label={`Preview of your quote header: ${agency.name || 'Your agency'}`}
    >
      <div className="flex flex-wrap items-center gap-4 p-5">
        {agency.logo ? (
          <img src={agency.logo} alt="" className="size-14 flex-none rounded-lg bg-surface object-contain p-1" />
        ) : (
          <span
            className="grid size-14 flex-none place-items-center rounded-lg border-2 border-dashed text-xl font-semibold"
            // eslint-disable-next-line no-restricted-syntax -- matches the readable ink chosen above
            style={{ borderColor: ink }}
            aria-hidden="true"
          >
            {(agency.name || 'A').charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-xl font-bold">{agency.name || 'Your agency'}</p>
          <p className="text-sm opacity-80">Travel quote for your customer</p>
        </div>
      </div>
      {contacts.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-1 bg-overlay/15 px-5 py-2.5 text-sm">
          {contacts.map(({ Icon, text }) => (
            <li key={text} className="flex min-w-0 items-center gap-1.5">
              <Icon size={14} aria-hidden="true" className="flex-none" />
              <span className="truncate">{text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
