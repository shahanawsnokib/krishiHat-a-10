"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";

export function ConfirmAction({ label, message, onConfirm, disabled }: {
  label: string; message: string; onConfirm: () => void; disabled?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <Button type="button" variant="outline" disabled={disabled} onClick={() => dialog.current?.showModal()}>{label}</Button>
    <dialog ref={dialog} className="m-auto max-w-sm rounded-2xl border border-border bg-card p-6 text-foreground backdrop:bg-black/40">
      <p>{message}</p>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => dialog.current?.close()}>Cancel</Button>
        <Button type="button" onClick={() => { dialog.current?.close(); onConfirm(); }}>Confirm</Button>
      </div>
    </dialog>
  </>;
}
