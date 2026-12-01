/** A trail from a start point to a saffron stop. The mark is also the favicon (src/app/icon.svg). */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-scene-top" />
      <path d="M10 23.5C10 17 22 17.5 22 11" fill="none" className="stroke-on-scene" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="10" cy="23.5" r="2.4" className="fill-on-scene" />
      <circle cx="22" cy="10.5" r="3.4" className="fill-accent" />
    </svg>
  );
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2 text-fg">
      <LogoMark size={size} />
      {/* eslint-disable-next-line no-restricted-syntax -- the wordmark scales with the size prop */}
      <span className="font-display leading-none font-bold tracking-tight" style={{ fontSize: size * 0.94 }}>
        Parao
      </span>
    </span>
  );
}
