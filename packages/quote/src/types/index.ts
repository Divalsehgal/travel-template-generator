export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ItineraryDay {
  title: string;
  description?: string;
}

/** A reusable trip. Quotes copy what they need from it, so edits never change a sent quote. */
export interface Project extends BaseEntity {
  title: string;
  location?: string;
  /** Free text such as "5 Days / 4 Nights"; the leading number sets the day count. */
  duration?: string;
  /** Per person, INR */
  price?: number;
  image?: string;
  itinerary: ItineraryDay[];
  inclusions: string[];
}

export type ProjectCreate = Omit<Project, 'id' | 'createdAt' | 'updatedAt'>;

/** Set once per agency; printed on every quote. */
export interface Agency {
  name: string;
  logo?: string;
  color: string;
  /** Quote layout id; unset means the default */
  template?: string;
  phone: string;
  email: string;
  website: string;
  gstin?: string;
  gstPct: number;
  advancePct: number;
  validDays: number;
  /** One item per line */
  exclusions: string;
  /** One item per line */
  terms: string;
}

export type QuoteStatus = 'draft' | 'sent' | 'accepted' | 'lost';

/** Everything the printed quote needs, so a saved quote renders the same forever. */
export interface QuoteData {
  number: string;
  createdAt: string;
  validTill: string;
  customer: { name: string; phone: string };
  pax: number;
  /** YYYY-MM-DD */
  startDate?: string;
  rate: number;
  discount: number;
  gstPct: number;
  advancePct: number;
  exclusions: string;
  terms: string;
  /** Layout id, copied from the agency so a saved quote keeps its look */
  template?: string;
  agency: Agency;
  trip: Pick<Project, 'title' | 'location' | 'duration' | 'image' | 'itinerary' | 'inclusions'>;
}

export interface QuoteRecord extends QuoteData {
  id: string;
  projectId: string;
  status: QuoteStatus;
  total: number;
  /** Set when the customer opens or accepts the shared link */
  viewedAt?: string;
  acceptedAt?: string;
}
