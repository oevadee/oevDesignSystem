import type { ComponentProps, ReactNode } from 'react';

import { classes } from './classes';
import { Spinner } from './Spinner';

/** The same five as on the iPhone. */
export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'quiet' | 'danger';

export type ButtonProps = {
  label: string;
  /** Leave out for `type="submit"` in a form. */
  onPress?: () => void;
  variant?: ButtonVariant;
  /** A small picture before the label, such as an SVG that draws in `currentColor`. */
  icon?: ReactNode;
  /** A tall pill for the one main action of a page. */
  large?: boolean;
  /** For tight places, such as a table row or the head of a card. */
  small?: boolean;
  loading?: boolean;
} & Omit<ComponentProps<'button'>, 'children' | 'onClick'>;

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  large = false,
  small = false,
  loading = false,
  disabled = false,
  type = 'button',
  className,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      onClick={onPress && (() => onPress())}
      className={buttonClass({ variant, large, small }, loading && 'oev-loading', className)}
    >
      <span className="oev-button-content">
        {icon}
        {label}
      </span>
      {loading ? <Spinner /> : null}
    </button>
  );
}

/** The look of a `Button` for a link: `<a className={buttonClass({ variant: 'secondary' })}>`. */
export function buttonClass(
  { variant = 'primary', large = false, small = false }: Pick<ButtonProps, 'variant' | 'large' | 'small'> = {},
  ...more: (string | false | undefined)[]
): string {
  return classes('oev-button', `oev-button-${variant}`, large && 'oev-large', small && 'oev-small', ...more);
}
