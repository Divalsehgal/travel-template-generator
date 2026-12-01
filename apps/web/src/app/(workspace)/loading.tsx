import { SkeletonHeader, SkeletonTable } from '@parao/ui';

/** Shown by Next while a signed-in page loads, so navigation never flashes blank. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-page px-6 pt-6 pb-12">
      <SkeletonHeader />
      <SkeletonTable rows={5} label="Loading page" />
    </div>
  );
}
