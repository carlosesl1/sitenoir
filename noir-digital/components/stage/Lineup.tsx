import { Device } from "./Device";
import type { Picture } from "./Picture";
import styles from "./Stage.module.css";
import { StagePicture } from "./StagePicture";

export interface Figure extends Picture {
  /** Said at the foot of the picture, such as the photo the others start from. */
  readonly label?: string;
}

function Standing({
  figure,
  priority = false,
  row,
}: {
  readonly figure: Figure;
  readonly priority?: boolean;
  readonly row: "front" | "back";
}) {
  return (
    <div className={styles["figure"]} data-row={row}>
      <div className={styles["rim"]}>
        <div className={styles["frame"]}>
          <StagePicture className={styles["photo"]} picture={figure} priority={priority} />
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
  // The second and the fourth stand off the screen of a phone, so they load only where they are seen.
  return (
    <div className={styles["lineup"]}>
      <Standing figure={first} priority={priority} row="back" />
      <Standing figure={second} row="front" />
      <Device kind="phone" priority={priority} screen={phone} />
      <Standing figure={third} priority={priority} row="front" />
      <Standing figure={fourth} row="back" />
    </div>
  );
}
