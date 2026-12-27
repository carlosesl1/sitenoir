import type { Picture } from "./Picture";
import styles from "./Stage.module.css";
import { StagePicture } from "./StagePicture";

/** A real screen of the product in black glass, with the light of the stage on its rim. */
export function Device({
  kind,
  priority = false,
  screen,
}: {
  readonly kind: "wide" | "phone";
  readonly priority?: boolean;
  readonly screen: Picture;
}) {
  return (
    <div className={styles["device"]} data-kind={kind}>
      <StagePicture picture={screen} priority={priority} />
    </div>
  );
}
