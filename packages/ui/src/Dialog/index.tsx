'use client';

import { useEffect, useId, useRef, type ReactNode } from 'react';

interface DialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Buttons for the footer, right-aligned */
  actions?: ReactNode;
}

/**
 * The browser's own modal <dialog>: it traps focus, closes on Escape and restores focus to whatever opened it,
 * which hand-rolled overlays rarely get right.
 */
export function Dialog({ open, title, onClose, children, actions }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    // Set once the dialog has mounted, which is before any effect runs
    const dialog = ref.current as HTMLDialogElement;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="w-140 rounded-xl border-0 bg-surface p-6 text-fg shadow-pop backdrop:bg-overlay/60"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <h2 id={titleId} className="text-lg">
        {title}
      </h2>
      <div className="mt-3 text-fg-muted">{children}</div>
      {actions && <div className="mt-6 flex justify-end gap-2">{actions}</div>}
    </dialog>
  );
}
