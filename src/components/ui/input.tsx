import * as React from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-lg border border-[#CBD5E1] bg-white px-3.5 py-2.5 text-sm text-[#121D27] transition-all duration-150 placeholder:text-[#737781] focus:border-[#00A896] focus:ring-3 focus:ring-[rgba(0,168,150,0.18)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#1E3046] dark:bg-[#111C2A] dark:text-[#F1F5F9] dark:placeholder:text-[#64748B] dark:focus:border-[#00B4D8] dark:focus:ring-[rgba(0,180,216,0.2)]",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";
