import type { ComponentProps } from 'react';

import { classes } from './classes';

export type ChipProps = {
  label: string;
  selected?: boolean;
  /** A small number after the label, such as how many things it holds. */
  count?: number;
  /** Leave out for a plain, non-interactive tag. */
  onPress?: () => void;
} & Omit<ComponentProps<'button'>, 'children' | 'onClick'>;

export function Chip({ label, selected = false, count, onPress, className, style, disabled, ...rest }: ChipProps) {
  const look = classes('oev-chip', selected && 'oev-selected', className);
  const content = (
    <>
      {label}
      {count === undefined ? null : <span className="oev-chip-count">{count}</span>}
    </>
  );
  if (!onPress) {
    return (
      <span className={look} style={style} id={rest.id} title={rest.title}>
        {content}
      </span>
    );
  }
  return (
    <button
      {...rest}
      type="button"
      aria-pressed={selected}
      disabled={disabled}
      onClick={() => onPress()}
      className={look}
      style={style}
    >
      {content}
    </button>
  );
}
