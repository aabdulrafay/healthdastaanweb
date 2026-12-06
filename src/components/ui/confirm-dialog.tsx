"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "./button";

export function ConfirmDialog({
  title,
  consequence,
  action,
  reasonRequired,
  onConfirm,
  onClose,
}: {
  title: string;
  consequence: string;
  action: string;
  reasonRequired?: boolean;
  onConfirm: (reason: string) => Promise<void>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setFailed(false);
    try {
      await onConfirm(reason.trim());
      onClose();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      aria-label={title}
      className="rounded-hd-field bg-hd-surface text-hd-text-primary m-auto max-w-sm p-6"
    >
      <form className="space-y-4" onSubmit={submit}>
        <h2 className="font-bold">{title}</h2>
        <p>{consequence}</p>
        {reasonRequired && (
          <label>
            Reason{" "}
            <textarea
              required
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
        )}
        {failed && <p role="alert">The action could not be completed. Try again.</p>}
        <Button
          type="button"
          variant="outline"
          autoFocus
          onClick={onClose}
          disabled={busy}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          variant="destructive"
          disabled={busy || Boolean(reasonRequired && !reason.trim())}
        >
          {action}
        </Button>
      </form>
    </dialog>
  );
}
