'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

import { Button } from './Button';
import { ConfirmDialog } from './ConfirmDialog';
import { IconButton } from './IconButton';
import { Lines } from './lines';

export type SheetProps = {
  title: string;
  /** Closing then asks first. */
  isChanged?: boolean;
  /** Stop showing it. */
  onClose: () => void;
  children: ReactNode;
};

/** A form over the page, as the modals on the iPhone. Render it to open it. */
export function Sheet({ title, isChanged = false, onClose, children }: SheetProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [isAsking, setAsking] = useState(false);
  const close = () => (isChanged ? setAsking(true) : onClose());
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      className="oev-dialog oev-sheet"
      aria-labelledby={id}
      onCancel={(event) => {
        if (event.target !== event.currentTarget) return; // Of a file box or the question in it.
        event.preventDefault(); // The page decides, by no longer showing it.
        close();
      }}
      // Not `onClick`: marking text in the form may end outside it.
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) close(); // The backdrop: the content fills the rest.
      }}
    >
      <div className="oev-sheet-content">
        <div className="oev-sheet-head">
          <h2 id={id} className="oev-heading">{title}</h2>
          <IconButton icon={<Lines name="close" />} label="Close" onPress={close} />
        </div>
        {children}
        <DiscardDialog open={isAsking} onDiscard={onClose} onKeep={() => setAsking(false)} />
      </div>
    </dialog>
  );
}

/** Leaves a form that is a page of its own. Asks first when there are changes. */
export function CancelButton({ isChanged, onCancel }: { isChanged: boolean; onCancel: () => void }) {
  const [isAsking, setAsking] = useState(false);
  return (
    <>
      <Button variant="quiet" label="Cancel" onPress={() => (isChanged ? setAsking(true) : onCancel())} />
      <DiscardDialog open={isAsking} onDiscard={onCancel} onKeep={() => setAsking(false)} />
    </>
  );
}

function DiscardDialog({ open, onDiscard, onKeep }: { open: boolean; onDiscard: () => void; onKeep: () => void }) {
  return (
    <ConfirmDialog
      open={open}
      title="Discard your changes?"
      message="What you typed here is not saved yet."
      cancelLabel="Keep editing"
      confirmLabel="Discard"
      destructive
      onConfirm={onDiscard}
      onCancel={onKeep}
    />
  );
}
