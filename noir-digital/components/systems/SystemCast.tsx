"use client";

import { Device } from "@/components/stage/Device";
import { Lineup } from "@/components/stage/Lineup";
import type { Picture } from "@/components/stage/Picture";
import { Spark } from "@/components/stage/Spark";
import styles from "@/components/stage/Stage.module.css";
import type { SystemOpening } from "@/data/systems";
import { useLanguage } from "@/features/i18n/LanguageProvider";

/** The product on the stage: its wide screen with the phone in front, or the phone among the people it dresses. */
export function SystemCast({
  cast,
  priority = false,
}: {
  readonly cast: SystemOpening["cast"];
  /** On the first screen, so its pictures load before anything else. */
  readonly priority?: boolean;
}) {
  const { t } = useLanguage();
  const translate = <T extends Picture>(source: T): T => ({
    ...source,
    alt: source.alt ? t(source.alt) : "",
  });
  if ("figures" in cast) {
    const [first, second, third, fourth] = cast.figures;
    return (
      <Lineup
        figures={[
          { ...translate(first), ...(first.label ? { label: t(first.label) } : {}) },
          translate(second),
          translate(third),
          translate(fourth),
        ]}
        phone={translate(cast.phone)}
        priority={priority}
      />
    );
  }
  return (
    <div className={styles["players"]}>
      <Device
        kind="wide"
        priority={priority}
        sizes="(max-width: 767px) 150vw, 1080px"
        screen={translate(cast.wide)}
      />
      <Spark />
      <Device
        kind="phone"
        priority={priority}
        sizes="(max-width: 767px) 62vw, 280px"
        screen={translate(cast.phone)}
      />
    </div>
  );
}
