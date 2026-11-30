export type AnalyticsEvent = 'package_created' | 'quote_downloaded' | 'quote_sent' | 'waitlist_joined';

declare global {
  interface Window {
    plausible?: (event: string) => void;
  }
}

/** Counts a product step. Never sends names, numbers or amounts, and does nothing when analytics is not set up. */
export function track(event: AnalyticsEvent): void {
  if (typeof window !== 'undefined') window.plausible?.(event);
}
