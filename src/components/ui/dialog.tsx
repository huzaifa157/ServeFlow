"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * Wraps the native <dialog> element. Focus trapping, Esc-to-close, the
 * top-layer stacking and making the rest of the page inert all come from the
 * platform - a hand-rolled modal has to reimplement every one of those and
 * usually gets focus return wrong.
 *
 * Children are unmounted while closed so a form inside starts clean each time
 * rather than showing the previous edit.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Several dialogs can be mounted on one page (categories and items each have
  // one), so a hardcoded id would put duplicates in the document and point
  // aria-labelledby at whichever happened to come first.
  const titleId = useId();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (open && !element.open) element.showModal();
    else if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      // Esc fires `cancel`; prevent the default close so React state stays the
      // single source of truth for whether the dialog is open.
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click landing on the dialog element itself is a backdrop click - the
      // panel inside catches everything else.
      onClick={(event) => {
        if (event.target === ref.current) onClose();
      }}
      aria-labelledby={titleId}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-line bg-surface p-0 text-ink shadow-lg"
    >
      {open && (
        <div className="max-h-[85vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
            <div>
              <h2 id={titleId} className="font-display text-xl text-ink">
                {title}
              </h2>
              {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="-mr-1 grid size-8 shrink-0 place-items-center rounded-md text-ink-muted transition-colors hover:bg-canvas-sunk hover:text-ink"
            >
              <X aria-hidden className="size-4" />
            </button>
          </div>

          <div className="px-6 py-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
