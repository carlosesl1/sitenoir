import Image from "next/image";

import type { Picture } from "./Picture";
import styles from "./Stage.module.css";

/** A real screen of the product in black glass, with the light of the stage on its rim. */
export function Device({
  kind,
  priority = false,
  screen,
  sizes,
}: {
  readonly kind: "wide" | "phone";
  readonly priority?: boolean;
  readonly screen: Picture;
  readonly sizes: string;
}) {
  return (
    <div className={styles["device"]} data-kind={kind}>
      <Image
        src={screen.src}
        alt={screen.alt}
        width={screen.width}
        height={screen.height}
        priority={priority}
        sizes={sizes}
      />
    </div>
  );
}
