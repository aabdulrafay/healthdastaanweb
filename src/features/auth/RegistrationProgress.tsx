"use client";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";

export function RegistrationProgress({
  step,
  titles,
}: {
  step: number;
  titles: string[];
}) {
  const ux = useTranslations("ux");
  const heading = useRef<HTMLHeadingElement>(null);
  const last = useRef(step);
  useEffect(() => {
    if (last.current !== step) {
      heading.current?.focus();
      last.current = step;
    }
  }, [step]);
  const label = ux("step", { step: step + 1, total: titles.length });
  return (
    <div className="space-y-2">
      <p className="text-hd-caption text-hd-text-secondary">{label}</p>
      <progress
        className="accent-hd-secondary w-full"
        aria-label={label}
        max={titles.length}
        value={step + 1}
      />
      <h2 ref={heading} tabIndex={-1} className="text-hd-body font-bold">
        {titles[step]}
      </h2>
    </div>
  );
}
