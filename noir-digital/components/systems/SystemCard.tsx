"use client";

import { filamentStyle } from "@/components/filament/FilamentPaths";
import type { SystemProduct } from "@/data/systems";
import { useLanguage } from "@/features/i18n/LanguageProvider";

import { ArrowTile } from "./ArrowTile";
import { SystemGlyph } from "./SystemGlyph";
import styles from "./Systems.module.css";

/** One system in a list: its icon lit in its own colour, what it is and a link to its page. */
export function SystemCard({
  headingLevel = "h2",
  index,
  system,
}: {
  readonly headingLevel?: "h2" | "h3";
  /** Position in the full list of systems, for its number. */
  readonly index: number;
  readonly system: SystemProduct;
}) {
  const { t } = useLanguage();
  const Heading = headingLevel;
  return (
    <a
      className={styles["systemCard"]}
      data-system={system.slug}
      href={`/sistemas/${system.slug}`}
      style={filamentStyle(system.tone)}
    >
      <div className={styles["cardMain"]}>
        <div className={styles["cardTop"]}>
          <span className={styles["cardSignal"]} aria-hidden="true">
            <SystemGlyph slug={system.slug} className={styles["cardGlyph"]} />
          </span>
          <span className={styles["cardNumber"]}>{String(index + 1).padStart(2, "0")}</span>
        </div>
        <p className={styles["cardCategory"]}>{t(system.category)}</p>
        <Heading className={styles["cardName"]}>{system.name}</Heading>
        <p className={styles["cardDescription"]}>{t(system.summary)}</p>
      </div>

      <div className={styles["cardFooter"]}>
        <span>{t(system.status)}</span>
        <ArrowTile direction="up-right" />
      </div>
    </a>
  );
}
