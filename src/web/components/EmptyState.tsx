import { Button, buttonClass, type ButtonVariant } from './Button';
import { classes } from './classes';
import { AppLink } from './LinkProvider';

export type EmptyStateProps = {
  title: string;
  body?: string;
  /** A button, or a link with `href`. `variant` is `primary` unless the page has another main button. */
  action?: { label: string; variant?: ButtonVariant } & ({ onPress: () => void; href?: undefined } | { href: string; onPress?: undefined });
  className?: string;
};

export function EmptyState({ title, body, action, className }: EmptyStateProps) {
  return (
    <div className={classes('oev-empty', className)}>
      <h2 className="oev-heading">{title}</h2>
      {body ? <p className="oev-muted">{body}</p> : null}
      {action?.href !== undefined ? (
        <AppLink href={action.href} className={buttonClass({ variant: action.variant })}>{action.label}</AppLink>
      ) : action ? (
        <Button label={action.label} variant={action.variant} onPress={action.onPress} />
      ) : null}
    </div>
  );
}
