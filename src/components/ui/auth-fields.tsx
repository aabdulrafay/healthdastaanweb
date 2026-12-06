"use client";

import { forwardRef, useState, type ComponentPropsWithoutRef } from "react";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";

type InputProps = ComponentPropsWithoutRef<typeof Input>;

export const LabeledInput = forwardRef<
  HTMLInputElement,
  InputProps & { id: string; label: string; hint?: string; error?: string }
>(({ id, label, hint, error, required, ...props }, ref) => (
  <div className="space-y-2">
    <Label htmlFor={id}>
      {label}
      {required && " *"}
    </Label>
    <Input
      id={id}
      ref={ref}
      required={required}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? id + "-error" : hint ? id + "-hint" : undefined}
      {...props}
    />
    {hint && (
      <p id={id + "-hint"} className="text-hd-small text-hd-text-secondary">
        {hint}
      </p>
    )}
    {error && (
      <p id={id + "-error"} className="text-hd-small text-hd-danger">
        {error}
      </p>
    )}
  </div>
));
LabeledInput.displayName = "LabeledInput";

export const OtpInput = forwardRef<HTMLInputElement, InputProps>((props, ref) => (
  <Input
    {...props}
    ref={ref}
    inputMode="numeric"
    maxLength={6}
    autoComplete="one-time-code"
    dir="ltr"
  />
));
OtpInput.displayName = "OtpInput";

export const PasswordField = forwardRef<
  HTMLInputElement,
  InputProps & { showLabel?: string; hideLabel?: string }
>(({ showLabel = "Show password", hideLabel = "Hide password", ...props }, ref) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex items-center gap-2">
      <Input {...props} ref={ref} type={visible ? "text" : "password"} />
      <Button
        type="button"
        variant="ghost"
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
      >
        {visible ? hideLabel : showLabel}
      </Button>
    </div>
  );
});
PasswordField.displayName = "PasswordField";

export const Select = forwardRef<HTMLSelectElement, ComponentPropsWithoutRef<"select">>(
  ({ className, ...props }, ref) => (
    <select
      {...props}
      ref={ref}
      className={[
        "min-h-hd-target rounded-hd-field border-hd-border bg-hd-surface text-hd-body focus-visible:outline-hd-focus-ring border px-3",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  )
);
Select.displayName = "Select";
