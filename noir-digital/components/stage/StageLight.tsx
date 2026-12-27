import styles from "./Stage.module.css";

/** NOIR's light, taken from the home page and lit in the colour of whoever is on the stage. */
export function StageLight() {
  return (
    <div className={styles["light"]} aria-hidden="true">
      <span className={styles["halo"]} />
      <span className={styles["strokes"]} />
    </div>
  );
}
