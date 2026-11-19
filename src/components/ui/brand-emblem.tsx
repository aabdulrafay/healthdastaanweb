import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

interface BrandEmblemProps extends React.HTMLAttributes<HTMLSpanElement> {
  size?: number;
}

export function BrandEmblem({ size = 36, className, style, ...props }: BrandEmblemProps) {
  return (
    <span
      role="img"
      aria-label="HealthDastaan"
      className={cn("relative block shrink-0 overflow-hidden drop-shadow-xs", className)}
      {...props}
      style={{ width: size, height: size, ...style }}
    >
      <Image
        src="/emblem.png"
        alt="HealthDastaan"
        fill
        sizes={`${size}px`}
        className="absolute inset-0 h-full w-full object-contain dark:hidden"
        priority
      />
      <Image
        src="/emblem-white.png"
        alt="HealthDastaan"
        fill
        sizes={`${size}px`}
        className="absolute inset-0 hidden h-full w-full object-contain dark:block"
        priority
      />
    </span>
  );
}
