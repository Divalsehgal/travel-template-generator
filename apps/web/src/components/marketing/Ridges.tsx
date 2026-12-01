/** Three mountain ridges, far to near. Pure decoration, so it is hidden from screen readers. */
/** `className` sets the height; the hero's is the default. */
export function Ridges({ className = 'h-30 sm:h-48 lg:h-65' }: { className?: string }) {
  return (
    <svg
      className={`pointer-events-none absolute inset-x-0 bottom-0 w-full ${className}`}
      viewBox="0 0 1200 260"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path className="fill-scene-far opacity-55" d="M0 150 L120 90 L210 130 L330 55 L450 120 L560 80 L690 140 L820 60 L940 125 L1060 85 L1200 130 V260 H0Z" />
      <path className="fill-scene-mid" d="M0 190 L140 130 L260 175 L400 110 L520 170 L650 120 L780 180 L920 115 L1050 170 L1200 140 V260 H0Z" />
      <path className="fill-scene-ground" d="M0 225 L160 185 L300 220 L460 170 L600 218 L760 180 L900 222 L1050 190 L1200 215 V260 H0Z" />
    </svg>
  );
}
