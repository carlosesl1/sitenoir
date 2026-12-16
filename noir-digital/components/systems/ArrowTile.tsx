import styles from "./Systems.module.css";

type ArrowDirection = "up-right" | "left";

// Line arrows on a 32-unit tile, stroke 1.5 with round caps like the brand's line icons.
const arrowPaths = {
  "up-right": ["M11.5 20.5l9-9", "M13.5 11.5h7v7"],
  left: ["M22 16H10", "M15 11l-5 5 5 5"],
} satisfies Record<ArrowDirection, readonly string[]>;

function ArrowGlyph({ direction, next }: { direction: ArrowDirection; next?: boolean }) {
  return (
    <svg
      className={styles["arrowGlyph"]}
      data-next={next ? "true" : undefined}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {arrowPaths[direction].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/**
 * An arrow in a frame cut at two opposite corners, like the brand's button. When its link is
 * hovered, the arrow travels out of the frame and a second one arrives in its place.
 */
export function ArrowTile({ direction }: { readonly direction: ArrowDirection }) {
  return (
    <span className={styles["arrowTile"]} data-direction={direction} aria-hidden="true">
      <svg
        className={styles["arrowFrame"]}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M.5.5h25l6 6v25h-25l-6-6z" />
      </svg>
      <ArrowGlyph direction={direction} />
      <ArrowGlyph direction={direction} next />
    </span>
  );
}
