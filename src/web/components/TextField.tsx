'use client';

import { useId, type ComponentProps } from 'react';

import { classes } from './classes';

export type TextFieldProps = {
  /** Shown above the box. Without it, pass `aria-label`. */
  label?: string;
  /** A hint below the box. */
  note?: string | null;
  /** What is wrong, below the box in place of the note. */
  error?: string | null;
  onChangeText?: (text: string) => void;
} & ComponentProps<'input'>;

/** A one-line text box. No autocorrect: it is mostly for names and handles. */
export function TextField({ label, note, error, onChangeText, onChange, id, className, style, ...rest }: TextFieldProps) {
  const made = useId();
  const inputId = id ?? made;
  const below = error || note;
  return (
    <div className={classes('oev-field', className)} style={style}>
      {label ? (
        <label className="oev-field-label" htmlFor={inputId}>
          {label}
        </label>
      ) : null}
      <input
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={error ? true : undefined}
        aria-describedby={below ? `${inputId}-below` : undefined}
        {...rest}
        id={inputId}
        className="oev-input"
        onChange={(event) => {
          onChange?.(event);
          onChangeText?.(event.target.value);
        }}
      />
      {below ? (
        <p id={`${inputId}-below`} role={error ? 'alert' : undefined} className={error ? 'oev-error' : 'oev-note'}>
          {below}
        </p>
      ) : null}
    </div>
  );
}
