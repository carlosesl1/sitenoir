import { FilamentPaths } from "@/components/filament/FilamentPaths";
import type { SystemSlug } from "@/data/systems";

// Line drawings on the AI icons' 48-unit grid (stroke 1.6, round caps), each showing what the system is.
const glyphPaths = {
  // A chef's toque: the kitchen, from the order to the stock room.
  mizeo: [
    "M15 28C9 28 7 23 9 19C11 15 15 15 17 16C18 11 22 9 24 9C26 9 30 11 31 16C33 15 37 15 39 19C41 23 39 28 33 28",
    "M15 28v10l2 2h14l2-2V28",
    "M15 34h18",
  ],
  // The sun above the clouds: every project in plain view.
  clareza: [
    "M39.5 12a5.5 5.5 0 1 1-11 0a5.5 5.5 0 1 1 11 0",
    "M13 37h22a6 6 0 0 0 0-12a9 9 0 0 0-17-.5a7 7 0 0 0-5 12.5z",
  ],
  // A hanger with a spark: a look picked by AI.
  taste: ["M20 11a4 4 0 1 1 4 4v4", "M24 19L5 32v1l2 2h34l2-2v-1z", "M39 6v8", "M35 10h8"],
} satisfies Record<SystemSlug, readonly string[]>;

export function SystemGlyph({
  className,
  slug,
}: {
  readonly className?: string | undefined;
  readonly slug: SystemSlug;
}) {
  return (
    <svg
      className={className}
      data-system-glyph={slug}
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <FilamentPaths paths={glyphPaths[slug]} />
    </svg>
  );
}
