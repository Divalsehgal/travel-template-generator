/** The Parao signature: a ticket tear line. Use between the price and the itinerary, and in a few empty states. */
export const Perforation = () => (
  <div className="relative my-6 border-t border-dashed border-line-strong" aria-hidden="true">
    <span className="absolute -top-2 -left-5 h-4 w-2 rounded-r-full border border-l-0 border-line bg-canvas" />
    <span className="absolute -top-2 -right-5 h-4 w-2 rounded-l-full border border-r-0 border-line bg-canvas" />
  </div>
);
