'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Select } from '@parao/ui';
import { DEMO_AGENCY, DEMO_PACKAGES } from '@parao/quote';
import type { QuoteData } from '@parao/quote';
import QuoteDocument from '../QuoteDocument';
import styles from './LiveQuote.module.scss';

/** The real quote component with demo data. Change the trip or the group size and the price moves. */
export function LiveQuote() {
  const [pkg, setPkg] = useState(0);
  const [pax, setPax] = useState(4);
  const p = DEMO_PACKAGES[pkg];

  const data: QuoteData = {
    number: 'Q-DEMO-001',
    createdAt: '2026-11-22T00:00:00.000Z',
    validTill: '2026-11-29T00:00:00.000Z',
    customer: { name: 'Aarav Mehta', phone: '' },
    pax,
    startDate: '2027-01-15',
    rate: p.price,
    discount: 0,
    gstPct: 5,
    advancePct: 25,
    exclusions: DEMO_AGENCY.exclusions,
    terms: DEMO_AGENCY.terms,
    agency: DEMO_AGENCY,
    trip: { title: p.title, location: p.location, duration: p.duration, image: p.image, itinerary: p.itinerary, inclusions: p.inclusions },
  };

  return (
    <div className={styles.bench}>
      <div className={styles.controls}>
        <Select aria-label="Trip" value={pkg} onChange={(e) => setPkg(Number(e.target.value))}>
          {DEMO_PACKAGES.map((x, i) => (
            <option key={x.title} value={i}>
              {x.title}
            </option>
          ))}
        </Select>
        <div className={styles.stepper} role="group" aria-label="Travellers">
          <button type="button" aria-label="Fewer travellers" onClick={() => setPax((n) => Math.max(1, n - 1))}>
            <Minus size={16} />
          </button>
          <span aria-live="polite">{pax} travellers</span>
          <button type="button" aria-label="More travellers" onClick={() => setPax((n) => Math.min(20, n + 1))}>
            <Plus size={16} />
          </button>
        </div>
      </div>
      <div className={styles.paper} role="group" aria-label="Example quote">
        <div className={styles.scale}>
          <QuoteDocument data={data} />
        </div>
      </div>
    </div>
  );
}
