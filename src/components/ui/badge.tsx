import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?:
    | "default"
    | "secondary"
    | "success"
    | "cleared"
    | "tracking"
    | "warning"
    | "destructive"
    | "urgent"
    | "primary"
    | "outline";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const variantStyles = {
    // Review / Active Tracking
    default:
      "bg-[rgba(0,168,150,0.12)] text-[#008375] border border-[rgba(0,168,150,0.2)] dark:bg-[rgba(14,210,176,0.15)] dark:text-[#0ED2B0] dark:border-[rgba(14,210,176,0.25)]",
    tracking:
      "bg-[rgba(0,168,150,0.12)] text-[#008375] border border-[rgba(0,168,150,0.2)] dark:bg-[rgba(14,210,176,0.15)] dark:text-[#0ED2B0] dark:border-[rgba(14,210,176,0.25)]",
    secondary:
      "bg-[#e4effd] text-[#1f3d6b] border border-[rgba(31,61,107,0.15)] dark:bg-[#162436] dark:text-[#abc7fe]",
    // Cleared / Normal
    success:
      "bg-[rgba(0,135,90,0.1)] text-[#00875A] border border-[rgba(0,135,90,0.2)] dark:bg-[rgba(16,185,129,0.16)] dark:text-[#10B981] dark:border-[rgba(16,185,129,0.3)]",
    cleared:
      "bg-[rgba(0,135,90,0.1)] text-[#00875A] border border-[rgba(0,135,90,0.2)] dark:bg-[rgba(16,185,129,0.16)] dark:text-[#10B981] dark:border-[rgba(16,185,129,0.3)]",
    // Authority / Primary
    primary:
      "bg-[#edf4ff] text-[#002654] border border-[rgba(11,60,120,0.15)] dark:bg-[#1f3d6b] dark:text-[#8da8de]",
    // Warning
    warning:
      "bg-[rgba(234,179,8,0.12)] text-[#a16207] border border-[rgba(234,179,8,0.25)] dark:bg-[rgba(234,179,8,0.18)] dark:text-[#facc15]",
    // Urgent / Critical
    destructive:
      "bg-[rgba(186,26,26,0.1)] text-[#BA1A1A] border border-[rgba(186,26,26,0.2)] dark:bg-[rgba(255,90,95,0.18)] dark:text-[#FF6B6B] dark:border-[rgba(255,107,107,0.3)]",
    urgent:
      "bg-[rgba(186,26,26,0.1)] text-[#BA1A1A] border border-[rgba(186,26,26,0.2)] dark:bg-[rgba(255,90,95,0.18)] dark:text-[#FF6B6B] dark:border-[rgba(255,107,107,0.3)]",
    outline:
      "border border-[#c3c6d1] text-[#434750] bg-white/70 dark:border-[#1E3046] dark:text-[#CBD5E1] dark:bg-[#111C2A]",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold tracking-wider transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}
