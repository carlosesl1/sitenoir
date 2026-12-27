import type { BlogPostSummary } from "@/features/blog/post-types";

/** Covers are drawn at 16:9 whatever the file's own size. */
const COVER_WIDTH = 1600;
const COVER_HEIGHT = 900;

/** The lighter copy that `scripts/blog-cover.mjs` saves beside each cover. The site has no image server to make it. */
export const phoneCoverOf = (src: string) => src.replace(/\.\w+$/, "-800.webp");

/** The cover of a post. Phones show it about 350 px wide, so they take the lighter copy. */
export function BlogCover({
  image: { alt, src },
  priority = false,
}: {
  readonly image: BlogPostSummary["image"];
  /** On the first screen, so it loads before the rest. */
  readonly priority?: boolean;
}) {
  return (
    <picture>
      <source media="(max-width: 480px)" srcSet={phoneCoverOf(src)} />
      <img
        alt={alt}
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        height={COVER_HEIGHT}
        loading={priority ? undefined : "lazy"}
        src={src}
        width={COVER_WIDTH}
      />
    </picture>
  );
}
