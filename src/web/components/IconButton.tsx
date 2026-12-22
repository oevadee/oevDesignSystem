import type { ComponentProps, ReactNode } from 'react';

import { classes } from './classes';

export type IconButtonProps = {
  /** An SVG that draws in `currentColor`. */
  icon: ReactNode;
  /** What screen readers say, and the tooltip. Also shown below the button with `showLabel`. */
  label: string;
  /** A shorter word under the button, when `label` is too long to show. */
  caption?: string;
  showLabel?: boolean;
  onPress: () => void;
  size?: number;
  danger?: boolean;
} & Omit<ComponentProps<'button'>, 'children' | 'onClick' | 'aria-label'>;

/** A round button with an icon, and optionally a small word below it. */
export function IconButton({
  icon,
  label,
  caption,
  showLabel = false,
  onPress,
  size = 40,
  danger = false,
  type = 'button',
  className,
  style,
  ...rest
}: IconButtonProps) {
  const button = (
    <button
      title={label}
      {...rest}
      type={type}
      aria-label={label}
      onClick={() => onPress()}
      className={classes('oev-icon-button', danger && 'oev-danger', className)}
      style={{ width: size, height: size, ...style }}
    >
      {icon}
    </button>
  );
  if (!showLabel) return button;
  return (
    <span className="oev-icon-button-box">
      {button}
      <span className={classes('oev-icon-button-caption', danger && 'oev-danger')} aria-hidden="true">
        {caption ?? label}
      </span>
    </span>
  );
}
