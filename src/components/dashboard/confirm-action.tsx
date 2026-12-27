"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";

export function ConfirmAction({ label, message, onConfirm, disabled }: {
  label: string; message: string; onConfirm: () => void; disabled?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <Button type="button" variant="outline" disabled={disabled} onClick={() => dialog.current?.showModal()}>{label}</Button>
    <dialog ref={dialog} aria-label={label} className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-2xl border border-border bg-card p-4 text-foreground backdrop:bg-black/40 sm:p-6">
      <p>{message}</p>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => dialog.current?.close()}>Cancel</Button>
        <Button type="button" onClick={() => { dialog.current?.close(); onConfirm(); }}>Confirm</Button>
      </div>
    </dialog>
  </>;
}
