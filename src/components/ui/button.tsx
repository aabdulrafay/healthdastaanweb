import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "default"
    | "secondary"
    | "outline"
    | "ghost"
    | "destructive"
    | "gradient"
    | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A896]/50 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.985] cursor-pointer";

    const variantStyles = {
      default:
        "bg-[#002654] text-white shadow-sm shadow-[#002654]/20 hover:bg-[#0B3C78] hover:shadow-md hover:shadow-[#00A896]/20 active:bg-[#001b3f]",
      gradient:
        "bg-brand-button text-white shadow-sm shadow-[#00A896]/20 hover:shadow-md hover:shadow-[#00A896]/30 hover:brightness-105 active:brightness-95",
      secondary:
        "border-[1.5px] border-[#00A896] bg-white text-[#006b5f] shadow-xs hover:bg-[#edf4ff] hover:text-[#002654] hover:border-[#0B3C78] hover:shadow-sm dark:bg-[#111C2A] dark:border-[#00B4D8] dark:text-[#0ED2B0]",
      outline:
        "border border-slate-200 bg-white/90 text-[#002654] shadow-xs hover:bg-slate-50 hover:border-[#00A896] hover:shadow-sm dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#F1F5F9] dark:hover:bg-[#162436]",
      ghost:
        "text-[#002654] hover:bg-slate-100/80 active:bg-slate-200/80 dark:text-[#0ED2B0] dark:hover:bg-slate-800/60",
      destructive:
        "bg-[#ba1a1a] text-white shadow-sm shadow-red-500/20 hover:bg-[#93000a] hover:shadow-md hover:shadow-red-500/30 active:bg-[#680005]",
      link: "text-[#006b5f] underline-offset-4 hover:underline hover:text-[#002654] dark:text-[#00B4D8] hover:-translate-y-0",
    };

    const sizeStyles = {
      default: "h-10 px-4 py-2",
      sm: "h-8 rounded-lg px-3 text-xs",
      lg: "h-12 rounded-2xl px-6 text-base font-bold",
      icon: "h-10 w-10 p-0 rounded-xl",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
