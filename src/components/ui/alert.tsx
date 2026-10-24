import * as React from "react";
import { cn } from "@/lib/utils";

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "destructive" | "warning" | "info" | "success";
}

export const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = "default", ...props }, ref) => {
    const variantStyles = {
      default:
        "bg-[var(--surface-container-low)] border-[rgba(11,60,120,0.12)] text-[var(--on-surface)]",
      destructive:
        "bg-red-500/10 border-red-500/25 text-[#BA1A1A] dark:bg-red-950/30 dark:border-red-900 dark:text-red-300",
      warning:
        "bg-amber-500/10 border-amber-500/30 text-amber-950 dark:bg-amber-950/30 dark:border-amber-900 dark:text-amber-300",
      info: "bg-[#002654]/10 border-[#002654]/20 text-[#002654] dark:bg-[#1f3d6b]/30 dark:border-[#8da8de]/30 dark:text-[#8da8de]",
      success:
        "bg-[#00875a]/10 border-[#00875a]/25 text-[#00875a] dark:bg-[#10b981]/15 dark:border-[#10b981]/30 dark:text-[#10b981]",
    };

    return (
      <div
        ref={ref}
        role="alert"
        className={cn(
          "relative w-full rounded-xl border p-4 text-sm [&>svg]:absolute [&>svg]:top-4 [&>svg]:left-4 [&>svg+div]:translate-y-[-3px] [&>svg~*]:pl-7",
          variantStyles[variant],
          className
        )}
        {...props}
      />
    );
  }
);
Alert.displayName = "Alert";

export const AlertTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h5
    ref={ref}
    className={cn("mb-1 leading-none font-semibold tracking-tight", className)}
    {...props}
  />
));
AlertTitle.displayName = "AlertTitle";

export const AlertDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm opacity-90 [&_p]:leading-relaxed", className)}
    {...props}
  />
));
AlertDescription.displayName = "AlertDescription";
