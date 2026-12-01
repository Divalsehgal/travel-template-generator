'use client';

import { computeTotals, type Agency, type Project, type QuoteData } from '@parao/quote';
import { useState } from 'react';

export interface Draft {
  name: string;
  phone: string;
  pax: number;
  startDate: string;
  rate: number;
  discount: number;
  gstPct: number;
  advancePct: number;
  validDays: number;
  exclusions: string;
  terms: string;
}

/** The form's state, and the QuoteData the preview and the saved record are both built from. */
export function useQuoteDraft(project: Project, agency: Agency) {
  const [today] = useState(() => new Date());
  const [number] = useState(() => `Q-${new Date().toISOString().slice(2, 10).replaceAll('-', '')}-${String(Date.now()).slice(-3)}`);
  const [draft, setDraft] = useState<Draft>({
    name: '',
    phone: '',
    pax: 2,
    startDate: '',
    rate: project.price ?? 0,
    discount: 0,
    gstPct: agency.gstPct,
    advancePct: agency.advancePct,
    validDays: agency.validDays,
    exclusions: agency.exclusions,
    terms: agency.terms,
  });

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const data: QuoteData = {
    number,
    createdAt: today.toISOString(),
    validTill: new Date(today.getTime() + draft.validDays * 86_400_000).toISOString(),
    customer: { name: draft.name, phone: draft.phone },
    pax: draft.pax,
    startDate: draft.startDate || undefined,
    rate: draft.rate,
    discount: draft.discount,
    gstPct: draft.gstPct,
    advancePct: draft.advancePct,
    exclusions: draft.exclusions,
    terms: draft.terms,
    template: agency.template,
    agency,
    trip: {
      title: project.title,
      location: project.location,
      duration: project.duration,
      image: project.image,
      itinerary: project.itinerary,
      inclusions: project.inclusions,
    },
  };

  return { draft, set, data, total: computeTotals(data).total };
}
