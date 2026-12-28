import { preload } from "react-dom";

import styles from "./Stage.module.css";

/** The shape of the light, which the styles use as a mask. */
export const STAGE_LIGHT_SHAPE = "/brand/noir-light-480.webp";

/** NOIR's light, taken from the home page and lit in the colour of whoever is on the stage. */
export function StageLight() {
  // The browser finds a mask only after the styles and the layout, too late for the largest thing on the first screen.
  preload(STAGE_LIGHT_SHAPE, { as: "image", crossOrigin: "anonymous", fetchPriority: "high" });
  return (
    <div className={styles["light"]} aria-hidden="true">
      <span className={styles["halo"]} />
      <span className={styles["strokes"]} />
    </div>
  );
}
