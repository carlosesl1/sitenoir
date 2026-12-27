import type { CSSProperties } from "react";

import type { Picture } from "./Picture";

/** What `scripts/stage-phone-pictures.mjs` cuts the copies for. Anything wider takes the picture itself. */
const PHONE = "(max-width: 480px)";

/** The copy of a picture for phones: lighter, and with only the part a phone shows of it. */
export const phoneCopyOf = (src: string) => src.replace(/\.webp$/, "-celular.webp");

/** A picture of the stage. The site has no image server, so the phone's copy is a file of its own. */
export function StagePicture({
  className,
  focus,
  picture: { alt, height, src, width },
  priority = false,
}: {
  readonly className?: string | undefined;
  /** The part of a photo that stays in view when it is cropped. */
  readonly focus?: string | undefined;
  readonly picture: Picture;
  /** On the first screen, so it loads before the rest. */
  readonly priority?: boolean;
}) {
  return (
    <picture>
      <source media={PHONE} srcSet={phoneCopyOf(src)} />
      <img
        alt={alt}
        className={className}
        decoding="async"
        fetchPriority={priority ? "high" : undefined}
        height={height}
        loading={priority ? undefined : "lazy"}
        src={src}
        style={focus ? ({ "--focus": focus } as CSSProperties) : undefined}
        width={width}
      />
    </picture>
  );
}
