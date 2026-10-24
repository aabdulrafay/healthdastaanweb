import * as React from "react";
import { cn } from "@/lib/utils";

interface BrandEmblemProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export function BrandEmblem({ size = 36, className, ...props }: BrandEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("shrink-0 drop-shadow-xs", className)}
      {...props}
    >
      <defs>
        {/* Ribbon 1: Deep Oceanic Royal Blue Gradient */}
        <linearGradient
          id="oceanicRibbon"
          x1="6"
          y1="8"
          x2="38"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0B3C78" />
          <stop offset="1" stopColor="#002654" />
        </linearGradient>

        {/* Ribbon 2: Radiant Cyan & Electric Aqua Gradient */}
        <linearGradient
          id="aquaRibbon"
          x1="42"
          y1="8"
          x2="10"
          y2="40"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#0ED2B0" />
          <stop offset="0.6" stopColor="#00A896" />
          <stop offset="1" stopColor="#006B5F" />
        </linearGradient>

        {/* Inner Leaf Motif: Emerald Regeneration Gradient */}
        <linearGradient
          id="leafMotif"
          x1="24"
          y1="14"
          x2="24"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#10B981" />
          <stop offset="1" stopColor="#00875A" />
        </linearGradient>
      </defs>

      {/* Ribbon Loop Left (Oceanic) */}
      <path
        d="M14 12C9.5 16.5 8 23 10.5 28.5C13 34 19 38 25 37C19.5 33 17 26 18.5 20C19.5 16 22 13 25 11C20.5 10.5 16.5 11 14 12Z"
        fill="url(#oceanicRibbon)"
        opacity="0.95"
      />

      {/* Ribbon Loop Right (Aqua / Cyan) */}
      <path
        d="M34 12C38.5 16.5 40 23 37.5 28.5C35 34 29 38 23 37C28.5 33 31 26 29.5 20C28.5 16 26 13 23 11C27.5 10.5 31.5 11 34 12Z"
        fill="url(#aquaRibbon)"
      />

      {/* Central Intersecting Heart-Leaf Motif */}
      <path
        d="M24 16C21.5 20 21 24.5 24 29C27 24.5 26.5 20 24 16Z"
        fill="url(#leafMotif)"
      />

      {/* Pulse Telemetry Dot */}
      <circle cx="24" cy="22.5" r="2.5" fill="#FFFFFF" />
    </svg>
  );
}
