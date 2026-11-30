import styles from './Ridges.module.scss';

/** Three mountain ridges, far to near. Pure decoration, so it is hidden from screen readers. */
export function Ridges() {
  return (
    <svg className={styles.ridges} viewBox="0 0 1200 260" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className={styles.far} d="M0 150 L120 90 L210 130 L330 55 L450 120 L560 80 L690 140 L820 60 L940 125 L1060 85 L1200 130 V260 H0Z" />
      <path className={styles.mid} d="M0 190 L140 130 L260 175 L400 110 L520 170 L650 120 L780 180 L920 115 L1050 170 L1200 140 V260 H0Z" />
      <path className={styles.near} d="M0 225 L160 185 L300 220 L460 170 L600 218 L760 180 L900 222 L1050 190 L1200 215 V260 H0Z" />
    </svg>
  );
}
