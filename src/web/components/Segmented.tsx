'use client';

import { useId, type CSSProperties } from 'react';

import { classes } from './classes';

export type SegmentedProps<T extends string> = {
  /** Read by screen readers for the whole group. */
  label: string;
  options: readonly { value: T; label: string }[];
  /** `null` when nothing is chosen yet. */
  value: T | null;
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** Real radio buttons underneath, so the arrow keys work as people expect. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  className,
  style,
}: SegmentedProps<T>) {
  const name = useId();
  return (
    <div role="radiogroup" aria-label={label} className={classes('oev-segmented', className)} style={style}>
      {options.map((option) => (
        <label key={option.value} className="oev-segment">
          <input
            type="radio"
            name={name}
            className="oev-hidden-input"
            checked={option.value === value}
            disabled={disabled}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
