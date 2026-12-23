"use client";

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

export function Dialog({ title, close, children, drawer = false }: { title: string; close: () => void; children: React.ReactNode; drawer?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog ref={ref} aria-labelledby={id} className={drawer ? "dialog drawer" : "dialog"}
    onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="dialog-body">
      <header className="dialog-head"><h2 id={id}>{title}</h2><button type="button" className="icon-button" onClick={close} aria-label="Close"><X size={19}/></button></header>
      {children}
    </div>
  </dialog>;
}
