"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from "lucide-react";
import type { AlertData, AlertType } from "./alert-context";
import { cn } from "@/lib/utils";

interface AlertItemProps {
  alert: AlertData;
  onDismiss: (id: string) => void;
}

const alertConfig: Record<
  AlertType,
  {
    icon: typeof CheckCircle2;
    containerClass: string;
    iconClass: string;
    progressClass: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    containerClass:
      "border-[#00875A]/25 bg-white/95 text-[#002654] shadow-lg shadow-[#00875A]/10 dark:border-[#10B981]/30 dark:bg-[#111C2A]/95 dark:text-white",
    iconClass: "text-[#00875A] dark:text-[#10B981]",
    progressClass: "bg-[#00875A] dark:bg-[#10B981]",
  },
  error: {
    icon: AlertCircle,
    containerClass:
      "border-red-500/25 bg-white/95 text-[#002654] shadow-lg shadow-red-500/10 dark:border-red-800/40 dark:bg-[#111C2A]/95 dark:text-white",
    iconClass: "text-[#BA1A1A] dark:text-red-400",
    progressClass: "bg-[#BA1A1A] dark:bg-red-400",
  },
  warning: {
    icon: AlertTriangle,
    containerClass:
      "border-amber-500/30 bg-white/95 text-[#002654] shadow-lg shadow-amber-500/10 dark:border-amber-700/40 dark:bg-[#111C2A]/95 dark:text-white",
    iconClass: "text-amber-600 dark:text-amber-400",
    progressClass: "bg-amber-500 dark:bg-amber-400",
  },
  info: {
    icon: Info,
    containerClass:
      "border-[#00A896]/30 bg-white/95 text-[#002654] shadow-lg shadow-[#00A896]/10 dark:border-[#0ED2B0]/30 dark:bg-[#111C2A]/95 dark:text-white",
    iconClass: "text-[#00A896] dark:text-[#0ED2B0]",
    progressClass: "bg-[#00A896] dark:bg-[#0ED2B0]",
  },
};

export function AlertItem({ alert, onDismiss }: AlertItemProps) {
  const { id, type, title, message, duration = 4500 } = alert;
  const config = alertConfig[type];
  const Icon = config.icon;
  const [progress, setProgress] = useState(100);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (duration <= 0) return;

    const startTime = Date.now();
    const interval = setInterval(() => {
      if (isPaused) return;

      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining <= 0) {
        clearInterval(interval);
        onDismiss(id);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [id, duration, isPaused, onDismiss]);

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      aria-live={type === "error" ? "assertive" : "polite"}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={cn(
        "pointer-events-auto relative flex w-full max-w-sm flex-col overflow-hidden rounded-2xl border p-4 shadow-xl backdrop-blur-xl transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:max-w-md",
        config.containerClass
      )}
    >
      <div className="flex items-start gap-3">
        <div className={cn("mt-0.5 shrink-0", config.iconClass)}>
          <Icon className="h-5 w-5" />
        </div>
        <div className="flex-1 pr-2">
          <h4 className="text-sm font-bold tracking-tight">{title}</h4>
          {message && (
            <p className="mt-1 text-xs leading-relaxed text-[#434750] dark:text-[#CBD5E1]">
              {message}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onDismiss(id)}
          aria-label="Dismiss alert"
          className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {duration > 0 && (
        <div className="absolute right-0 bottom-0 left-0 h-1 bg-black/5 dark:bg-white/5">
          <div
            className={cn("h-full transition-all duration-75", config.progressClass)}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
