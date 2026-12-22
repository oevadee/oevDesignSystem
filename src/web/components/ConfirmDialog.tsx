'use client';

import { useEffect, useId, useRef } from 'react';

import { Button } from './Button';

export type ConfirmDialogProps = {
  open: boolean;
  /** A question, such as 'Delete this plan?'. */
  title: string;
  /** What happens, and whether it can be undone. */
  message?: string;
  /** Names the action, such as 'Delete'. Never 'OK' or 'Yes'. */
  confirmLabel: string;
  cancelLabel?: string;
  /** For something that cannot be undone. */
  destructive?: boolean;
  /** Keeps the dialog open with a spinner while the action runs. */
  loading?: boolean;
  onConfirm: () => void;
  /** Also for Escape and a click outside. Set `open` to false in here. */
  onCancel: () => void;
};

/** Asks before something that is hard to undo. Starts on Cancel, so a stray Enter does no harm. */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  const cancel = () => {
    if (!loading) onCancel();
  };
  return (
    <dialog
      ref={dialog}
      className="oev-dialog"
      aria-labelledby={id}
      aria-describedby={message ? `${id}-message` : undefined}
      onCancel={(event) => {
        event.preventDefault(); // `open` decides, not the browser.
        cancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) cancel(); // The backdrop: the content fills the rest.
      }}
    >
      <div className="oev-dialog-content">
        <h2 id={id} className="oev-heading">
          {title}
        </h2>
        {message ? (
          <p id={`${id}-message`} className="oev-muted">
            {message}
          </p>
        ) : null}
        <div className="oev-dialog-actions">
          <Button label={cancelLabel} variant="secondary" autoFocus disabled={loading} onPress={cancel} />
          <Button
            label={confirmLabel}
            loading={loading}
            className={destructive ? 'oev-button-destructive' : undefined}
            onPress={onConfirm}
          />
        </div>
      </div>
    </dialog>
  );
}
