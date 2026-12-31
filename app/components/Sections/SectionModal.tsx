"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function SectionModal({ title, onClose, children, compact = false, wide = false }: {
  title: string; onClose: () => void; children: ReactNode; compact?: boolean; wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>('input[type="search"]')?.focus();
    return () => dialog.close();
  }, []);

  return (
    <dialog ref={ref} aria-labelledby="section-title" className={"module-dialog" + (compact ? " compact" : wide ? " wide" : "")}
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="module-contents">
        <header>
          <h2 id="section-title">{title}</h2>
          <button type="button" className="console-control" aria-label="Close" onClick={onClose}><X size={21} /></button>
        </header>
        <div className="module-body custom-scrollbar">{children}</div>
      </div>
    </dialog>
  );
}
