import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    "default" | "secondary" | "outline" | "ghost" | "destructive" | "gradient" | "link";
  size?: "default" | "sm" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A896] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] cursor-pointer";

    const variantStyles = {
      default:
        "bg-[#002654] text-white shadow-clinical-1 hover:bg-[#0B3C78] hover:shadow-glow-aqua active:bg-[#001b3f]",
      gradient:
        "bg-brand-button text-white shadow-clinical-1 hover:shadow-glow-aqua hover:brightness-105 active:brightness-95",
      secondary:
        "border-[1.5px] border-[#00A896] bg-white text-[#006b5f] hover:bg-[#edf4ff] hover:text-[#002654] hover:border-[#0B3C78] dark:bg-[#111C2A] dark:border-[#00B4D8] dark:text-[#0ED2B0]",
      outline:
        "border border-[#c3c6d1] bg-white text-[#002654] shadow-clinical-1 hover:bg-[#edf4ff] hover:border-[#00A896] dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#F1F5F9] dark:hover:bg-[#162436]",
      ghost:
        "text-[#002654] hover:bg-[rgba(11,60,120,0.06)] active:bg-[rgba(11,60,120,0.1)] dark:text-[#0ED2B0] dark:hover:bg-[rgba(0,180,216,0.1)]",
      destructive:
        "bg-[#ba1a1a] text-white shadow-clinical-1 hover:bg-[#93000a] active:bg-[#680005]",
      link: "text-[#006b5f] underline-offset-4 hover:underline hover:text-[#002654] dark:text-[#00B4D8]",
    };

    const sizeStyles = {
      default: "h-10 px-4 py-2",
      sm: "h-8 rounded-md px-3 text-xs",
      lg: "h-12 rounded-lg px-6 text-base font-bold",
      icon: "h-10 w-10 p-0",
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
