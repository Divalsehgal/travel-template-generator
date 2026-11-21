import type { BaseEntity } from './common';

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
