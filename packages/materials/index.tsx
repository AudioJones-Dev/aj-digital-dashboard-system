"use client";

import type { HTMLAttributes, ReactNode } from "react";

export type MaterialSurfaceKind = "matte" | "acrylic" | "glass" | "paper";
export type IlluminationTone = "none" | "signal" | "white";

export interface MaterialSurfaceProps extends HTMLAttributes<HTMLDivElement> {
  readonly material?: MaterialSurfaceKind;
  readonly illumination?: IlluminationTone;
  readonly children: ReactNode;
}

export function MaterialSurface({
  material = "matte",
  illumination = "none",
  className = "",
  children,
  ...rest
}: MaterialSurfaceProps) {
  const illuminationClass =
    illumination === "signal"
      ? "aj-illumination-signal"
      : illumination === "white"
        ? "aj-illumination-white"
        : "";
  return (
    <div
      className={`aj-material-${material} ${illuminationClass} ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}

export function MonochromaticGrainOverlay() {
  return (
    <svg
      className="aj-grain-layer"
      aria-hidden="true"
      focusable="false"
      width="100%"
      height="100%"
    >
      <filter id="ajds-monochromatic-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves={3}
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#ajds-monochromatic-grain)" />
    </svg>
  );
}
