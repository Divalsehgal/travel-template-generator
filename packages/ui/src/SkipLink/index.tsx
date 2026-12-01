/** First focusable thing on the page: lets keyboard users jump past the navigation. */
export const SkipLink = ({ target = 'main' }: { target?: string }) => (
  <a className="fixed top-2 left-2 z-100 -translate-y-24 rounded-md bg-primary px-4 py-2 text-on-primary no-underline focus:translate-y-0" href={`#${target}`}>
    Skip to content
  </a>
);
