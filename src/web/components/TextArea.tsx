'use client';

import { useId, type ComponentProps } from 'react';

import { classes } from './classes';

export type TextAreaProps = {
  /** Shown above the box. Without it, pass `aria-label`. */
  label?: string;
  /** A hint below the box. */
  note?: string | null;
  /** What is wrong, below the box in place of the note. */
  error?: string | null;
  onChangeText?: (text: string) => void;
} & ComponentProps<'textarea'>;

/** A text box of several lines, for ordinary words. On the iPhone this is a `TextField` with `multiline`. */
export function TextArea({ label, note, error, onChangeText, onChange, id, className, style, rows = 3, ...rest }: TextAreaProps) {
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
      <textarea
        aria-invalid={error ? true : undefined}
        aria-describedby={below ? `${inputId}-below` : undefined}
        rows={rows}
        {...rest}
        id={inputId}
        className="oev-input oev-text-area"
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
