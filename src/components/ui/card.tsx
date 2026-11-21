import * as React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  telemetryAccent?: "cleared" | "monitoring" | "attention" | "critical" | "none";
  accent?: "cleared" | "monitoring" | "attention" | "critical" | "none";
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, telemetryAccent, accent, ...props }, ref) => {
    const effectiveAccent = accent || telemetryAccent || "none";
    const accentBorder = {
      none: "",
      cleared: "border-l-3 border-l-[#00875A] dark:border-l-[#10B981]",
      monitoring: "border-l-3 border-l-[#00A896] dark:border-l-[#00B4D8]",
      attention: "border-l-3 border-l-[#0B3C78] dark:border-l-[#60A5FA]",
      critical: "border-l-3 border-l-[#BA1A1A] dark:border-l-[#FF6B6B]",
    };

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800/80 dark:bg-[#111C2A] dark:text-[#F1F5F9]",
          accentBorder[effectiveAccent],
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = "Card";

export const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
));
CardHeader.displayName = "CardHeader";

export const CardTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h3
    ref={ref}
    className={cn(
      "leading-none font-bold tracking-tight text-[#002654] dark:text-[#F1F5F9]",
      className
    )}
    {...props}
  />
));
CardTitle.displayName = "CardTitle";

export const CardDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p
    ref={ref}
    className={cn(
      "text-xs leading-relaxed text-[#434750] dark:text-[#94A3B8]",
      className
    )}
    {...props}
  />
));
CardDescription.displayName = "CardDescription";

export const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
));
CardContent.displayName = "CardContent";

export const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex items-center p-6 pt-0", className)} {...props} />
));
CardFooter.displayName = "CardFooter";
