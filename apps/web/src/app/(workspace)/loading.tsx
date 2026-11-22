import { Skeleton, SkeletonList } from '@parao/ui';
import styles from './loading.module.scss';

/** Shown by Next while a signed-in page loads, so navigation never flashes blank. */
export default function Loading() {
  return (
    <div className={styles.page}>
      <Skeleton width={180} height={32} />
      <SkeletonList rows={4} label="Loading page" />
    </div>
  );
}
