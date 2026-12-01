'use client';

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { DEMO_AGENCY, DEMO_PACKAGES } from '@parao/quote';
import type { QuoteData } from '@parao/quote';
import QuoteDocument from '../QuoteDocument';

const STEP = 'grid size-8 cursor-pointer place-items-center rounded-sm border-0 bg-transparent text-inherit hover:bg-scene-far focus-visible:outline-on-scene';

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
    <div className="flex flex-col gap-4 rounded-xl bg-scene-top p-5">
      <div className="flex flex-wrap items-center gap-3">
        {/* The slab is always dark, so this select is styled here rather than with the light-surface Select */}
        <select
          className="h-10 min-w-55 flex-1 rounded-md border-0 bg-scene-mid px-3 font-text text-sm text-on-scene focus-visible:outline-2 focus-visible:outline-on-scene"
          aria-label="Trip"
          value={pkg}
          onChange={(e) => setPkg(Number(e.target.value))}
        >
          {DEMO_PACKAGES.map((x, i) => (
            <option key={x.title} value={i}>
              {x.title}
            </option>
          ))}
        </select>
        <div className="inline-flex h-10 items-center gap-1 rounded-md bg-scene-mid px-1 text-sm text-on-scene" role="group" aria-label="Travellers">
          <button type="button" className={STEP} aria-label="Fewer travellers" onClick={() => setPax((n) => Math.max(1, n - 1))}>
            <Minus size={16} />
          </button>
          <span className="min-w-24 text-center" aria-live="polite">
            {pax} travellers
          </span>
          <button type="button" className={STEP} aria-label="More travellers" onClick={() => setPax((n) => Math.min(20, n + 1))}>
            <Plus size={16} />
          </button>
        </div>
      </div>
      <div
        className="relative h-140 overflow-hidden rounded-md bg-surface after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-24 after:bg-linear-to-b after:from-transparent after:to-surface"
        role="group"
        aria-label="Example quote"
      >
        <div className="origin-top-left scale-40 sm:scale-52 xl:scale-62">
          <QuoteDocument data={data} />
        </div>
      </div>
    </div>
  );
}
