import { type CSSProperties, useId } from "react";

import styles from "./Filament.module.css";

/** One colour of the spectrum: each card lights its icon with its own. */
export type SpectralTone = "red" | "orange" | "yellow" | "green" | "blue" | "violet";

/** Style for the element that hosts a filament icon: sets the colour its light takes. */
export function filamentStyle(tone: SpectralTone): CSSProperties {
  return { "--filament-color": `var(--color-spectral-${tone})` } as CSSProperties;
}

/**
 * A drawing as light: a short bloom, a tube in the host's colour and a white core on top.
 * `line` draws strokes on a 48-unit grid (`<svg viewBox="0 0 48 48">`). `solid` lights a filled
 * mark, such as a brand logo, drawn on any grid: `grid` is its viewBox size, so the rim and the
 * bloom keep the same size on screen. The host sets `--filament-color` with `filamentStyle`, and
 * on hover raises `--filament-tube` and `--filament-bloom` to make it glow.
 */
export function FilamentPaths({
  grid = 48,
  paths,
  variant = "line",
}: {
  readonly grid?: number;
  readonly paths: readonly string[];
  readonly variant?: "line" | "solid";
}) {
  const filterId = `filament-${useId().replace(/[^\w-]/g, "")}`;
  const scale = grid / 48;
  const lines = paths.map((d) => <path key={d} d={d} />);

  return (
    <g
      className={variant === "solid" ? styles["solid"] : undefined}
      data-filament-variant={variant}
      style={{ "--filament-scale": scale } as CSSProperties}
    >
      <defs>
        <filter
          id={filterId}
          x="-60%"
          y="-60%"
          width="220%"
          height="220%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={2.6 * scale} result="bloom" />
          <feMerge>
            <feMergeNode in="bloom" />
            <feMergeNode in="bloom" />
          </feMerge>
        </filter>
      </defs>
      <g className={styles["bloom"]} data-filament="bloom" filter={`url(#${filterId})`}>
        {lines}
      </g>
      <g className={styles["tube"]} data-filament="tube">
        {lines}
      </g>
      <g className={styles["core"]} data-filament="core">
        {lines}
      </g>
    </g>
  );
}
