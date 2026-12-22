'use client';

import { useId } from 'react';

import { classes } from './classes';

export type SwitchProps = {
  label: string;
  /** A quieter line below the label. */
  note?: string | null;
  value: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
  className?: string;
};

/** An on/off switch with its words beside it. The whole row can be clicked. */
export function Switch({ label, note, value, onChange, disabled = false, className }: SwitchProps) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-labelledby={id}
      aria-describedby={note ? `${id}-note` : undefined}
      disabled={disabled}
      onClick={() => onChange(!value)}
      className={classes('oev-switch-row', className)}
    >
      <span className="oev-switch-words">
        <span id={id}>{label}</span>
        {note ? (
          <span id={`${id}-note`} className="oev-note">
            {note}
          </span>
        ) : null}
      </span>
      <span className="oev-switch" aria-hidden="true" />
    </button>
  );
}
