import Image from "next/image";
import type { CSSProperties } from "react";

import type { Picture } from "./Picture";
import styles from "./Stage.module.css";

export interface MomentContent {
  /** One word, big enough to read at a glance. */
  readonly title: string;
  readonly line?: string;
  readonly photo: Picture;
  /** The part of the photo that stays in view when it is cropped. */
  readonly focus?: string;
  /** A real piece of the product standing in the photo. */
  readonly piece: Picture;
  readonly place: "beside" | "low" | "bleed" | "corner";
  /** Wide and narrow alternate, two to a row; quarters stand four to a row. */
  readonly size: "wide" | "narrow" | "quarter";
}

/** A photo of the real thing with a real piece of the product over it, one word and one line. */
export function Moment({ focus, line, photo, piece, place, size, title }: MomentContent) {
  return (
    <li className={styles["moment"]} data-size={size}>
      <div className={styles["rim"]}>
        <div className={styles["frame"]}>
          <Image
            className={styles["photo"]}
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            sizes="(max-width: 767px) 100vw, 60vw"
            style={focus ? ({ "--focus": focus } as CSSProperties) : undefined}
          />
          <div
            className={styles["piece"]}
            data-place={place}
            data-shape={piece.width > piece.height ? "wide" : "tall"}
          >
            <Image
              src={piece.src}
              alt={piece.alt}
              width={piece.width}
              height={piece.height}
              sizes="(max-width: 767px) 70vw, 34vw"
            />
          </div>
          <div className={styles["caption"]}>
            <h3>{title}</h3>
            {line ? <p>{line}</p> : null}
          </div>
        </div>
      </div>
    </li>
  );
}
