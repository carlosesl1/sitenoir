"use client";

import Image from "next/image";

import { filamentStyle } from "@/components/filament/FilamentPaths";
import styles from "@/components/stage/Stage.module.css";
import type { SystemProduct } from "@/data/systems";
import { useLanguage } from "@/features/i18n/LanguageProvider";

import { SystemGlyph } from "./SystemGlyph";

export function SystemsFooter({
  note,
  others = [],
}: {
  readonly note?: string;
  readonly others?: readonly SystemProduct[];
}) {
  const { t } = useLanguage();
  return (
    <footer className={styles["footer"]}>
      {others.length > 0 ? (
        <nav className={styles["others"]} aria-label={t("Outros sistemas")}>
          {others.map((system) => (
            <a
              key={system.slug}
              href={`/sistemas/${system.slug}`}
              style={filamentStyle(system.tone)}
            >
              <SystemGlyph slug={system.slug} />
              {system.name}
            </a>
          ))}
        </nav>
      ) : null}
      <div className={styles["base"]}>
        <a className={styles["home"]} href="/" aria-label={t("NOIR DIGITAL — Página inicial")}>
          <Image src="/brand/noir-symbol.svg" width="164" height="186" alt="" />
          <Image src="/brand/noir-wordmark.svg" width="389" height="116" alt="" />
        </a>
        {note ? <p className={styles["note"]}>{t(note)}</p> : null}
        <nav aria-label={t("Navegação final dos sistemas")}>
          <a href="/sistemas">{t("Sistemas")}</a>
          <a href="/blog">{t("Blog")}</a>
          <a href="/contato">{t("Contato")}</a>
        </nav>
      </div>
    </footer>
  );
}
