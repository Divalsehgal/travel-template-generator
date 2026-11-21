import styles from './Logo.module.scss';

/** A trail from a start point to a saffron stop. The mark is also the favicon (src/app/icon.svg). */
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="var(--ink-900)" />
      <path d="M10 23.5C10 17 22 17.5 22 11" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="10" cy="23.5" r="2.4" fill="#fff" />
      <circle cx="22" cy="10.5" r="3.4" fill="var(--saffron-500)" />
    </svg>
  );
}

export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className={styles.logo} style={{ fontSize: size * 0.75 }}>
      <LogoMark size={size} />
      <span className={styles.word}>Parao</span>
    </span>
  );
}
