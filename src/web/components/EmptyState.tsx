import { Button } from './Button';
import { classes } from './classes';

export type EmptyStateProps = {
  title: string;
  body?: string;
  action?: { label: string; onPress: () => void };
  className?: string;
};

export function EmptyState({ title, body, action, className }: EmptyStateProps) {
  return (
    <div className={classes('oev-empty', className)}>
      <h2 className="oev-heading">{title}</h2>
      {body ? <p className="oev-muted">{body}</p> : null}
      {action ? <Button label={action.label} onPress={action.onPress} /> : null}
    </div>
  );
}
