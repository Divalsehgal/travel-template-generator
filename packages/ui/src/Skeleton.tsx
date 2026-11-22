import styles from './Skeleton.module.scss';

/** A grey placeholder block. Decorative: the wrapping SkeletonList announces the loading state once. */
export function Skeleton({ width = '100%', height = 16, className = '' }: { width?: number | string; height?: number | string; className?: string }) {
  return <span className={`${styles.block} ${className}`} style={{ width, height }} aria-hidden="true" />;
}

/** Placeholder rows for a list that is loading. One polite announcement, not one per block. */
export function SkeletonList({ rows = 3, label = 'Loading' }: { rows?: number; label?: string }) {
  return (
    <div className={styles.list} role="status" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={`row-${i + 1}`} className={styles.row}>
          <Skeleton width={56} height={56} />
          <div className={styles.lines}>
            <Skeleton width="40%" height={16} />
            <Skeleton width="65%" height={12} />
          </div>
        </div>
      ))}
    </div>
  );
}
