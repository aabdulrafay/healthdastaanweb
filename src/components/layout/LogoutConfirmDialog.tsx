"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

const emptySubscribe = () => () => {};

interface LogoutConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void> | void;
  roleName?: string;
}

export function LogoutConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  roleName = "Doctor or Organization",
}: LogoutConfirmDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onOpenChange(false);
      }
    };

    if (open) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, isSubmitting, onOpenChange]);

  if (!open || !mounted) return null;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    try {
      await onConfirm();
    } finally {
      setIsSubmitting(false);
      onOpenChange(false);
    }
  };

  const dialogContent = (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-dialog-title"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto p-4 sm:p-6"
    >
      {/* Dimmed full-screen backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => {
          if (!isSubmitting) onOpenChange(false);
        }}
      />

      {/* Modal Dialog Card */}
      <div className="relative z-10 my-auto w-full max-w-md overflow-hidden rounded-3xl border border-[rgba(186,26,26,0.2)] bg-white p-6 shadow-2xl transition-all sm:p-7 dark:border-red-950/60 dark:bg-[#111C2A]">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-[#BA1A1A] dark:bg-red-950/40 dark:text-red-400">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2
              id="logout-dialog-title"
              className="text-lg font-extrabold tracking-tight text-[#002654] dark:text-white"
            >
              Confirm Sign Out
            </h2>
            <p className="text-xs leading-relaxed text-[#434750] dark:text-[#94A3B8]">
              Are you sure you want to end your active{" "}
              <strong className="text-[#002654] dark:text-slate-200">{roleName}</strong>{" "}
              session? Any unsaved medical notes, consultations, or draft forms will be
              closed.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => onOpenChange(false)}
            className="h-10 text-xs font-semibold"
          >
            Stay Signed In
          </Button>
          <Button
            type="button"
            disabled={isSubmitting}
            onClick={handleConfirm}
            className="h-10 gap-1.5 bg-[#BA1A1A] text-xs font-bold text-white hover:bg-[#93000a] dark:bg-red-600 dark:hover:bg-red-700"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Signing Out...
              </>
            ) : (
              <>
                <LogOut className="h-3.5 w-3.5" />
                Yes, Sign Out
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );

  return createPortal(dialogContent, document.body);
}
