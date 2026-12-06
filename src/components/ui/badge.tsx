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
      "border border-hd-border bg-hd-info-background text-hd-info",
    tracking:
      "border border-hd-border bg-hd-info-background text-hd-info",
    secondary:
      "border border-hd-border bg-hd-info-background text-hd-info",
    // Cleared / Normal
    success:
      "border border-hd-border bg-hd-success-background text-hd-success",
    cleared:
      "border border-hd-border bg-hd-success-background text-hd-success",
    // Authority / Primary
    primary:
      "border border-hd-border bg-hd-info-background text-hd-info",
    // Warning
    warning:
      "border border-hd-border bg-hd-warning-background text-hd-warning",
    // Urgent / Critical
    destructive:
      "border border-hd-border bg-hd-danger-background text-hd-danger",
    urgent:
      "border border-hd-border bg-hd-danger-background text-hd-danger",
    outline:
      "border border-hd-border bg-hd-info-background text-hd-info",
  };

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full px-3 py-0.5 text-hd-small font-semibold tracking-wider transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  );
}
