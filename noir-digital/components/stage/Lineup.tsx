import Image from "next/image";

import { Device } from "./Device";
import type { Picture } from "./Picture";
import styles from "./Stage.module.css";

export interface Figure extends Picture {
  /** Said at the foot of the picture, such as the photo the others start from. */
  readonly label?: string;
}

function Standing({
  figure,
  priority,
  row,
}: {
  readonly figure: Figure;
  readonly priority: boolean;
  readonly row: "front" | "back";
}) {
  return (
    <div className={styles["figure"]} data-row={row}>
      <div className={styles["rim"]}>
        <div className={styles["frame"]}>
          <Image
            className={styles["photo"]}
            src={figure.src}
            alt={figure.alt}
            width={figure.width}
            height={figure.height}
            priority={priority}
            sizes="(max-width: 767px) 42vw, 230px"
          />
          {figure.label ? <p>{figure.label}</p> : null}
        </div>
      </div>
    </div>
  );
}

/** The phone in the middle and two people on each side of it. */
export function Lineup({
  figures,
  phone,
  priority = false,
}: {
  readonly figures: readonly [Figure, Figure, Figure, Figure];
  readonly phone: Picture;
  /** On the first screen, so its pictures load before anything else. */
  readonly priority?: boolean;
}) {
  const [first, second, third, fourth] = figures;
  return (
    <div className={styles["lineup"]}>
      <Standing figure={first} priority={priority} row="back" />
      <Standing figure={second} priority={priority} row="front" />
      <Device
        kind="phone"
        priority={priority}
        sizes="(max-width: 767px) 56vw, 270px"
        screen={phone}
      />
      <Standing figure={third} priority={priority} row="front" />
      <Standing figure={fourth} priority={priority} row="back" />
    </div>
  );
}
