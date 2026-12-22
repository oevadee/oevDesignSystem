import { classes } from './classes';
import { Spinner } from './Spinner';

/** While a page or card loads. When it fails, show an `EmptyState` with a retry action instead. */
export function Loading({ label = 'Loading…', className }: { label?: string; className?: string }) {
  return (
    <p role="status" className={classes('oev-loading-line', className)}>
      <Spinner />
      {label}
    </p>
  );
}
