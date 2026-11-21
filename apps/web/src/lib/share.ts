/** The customer's link to a quote. Browser only, because it needs the current origin. */
export const shareUrl = (id: string) => `${globalThis.location.origin}/q/${id}`;
