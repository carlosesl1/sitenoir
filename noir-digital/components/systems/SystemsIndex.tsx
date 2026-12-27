"use client";

import Image from "next/image";

import { SpectrumContactCta } from "@/components/contact/SpectrumContactCta";
import { filamentStyle } from "@/components/filament/FilamentPaths";
import styles from "@/components/stage/Stage.module.css";
import { StageLight } from "@/components/stage/StageLight";
import type { SystemProduct } from "@/data/systems";
import { useLanguage } from "@/features/i18n/LanguageProvider";
import { SystemCast } from "./SystemCast";
import { SystemGlyph } from "./SystemGlyph";
import { SystemsFooter } from "./SystemsFooter";

/** Every product on one page, each standing in its own light. */
export function SystemsIndex({ systems }: { readonly systems: readonly SystemProduct[] }) {
  const { t } = useLanguage();
  return (
    <div className={styles["page"]}>
      <header className={styles["hero"]}>
        <h1 className={styles["title"]}>
          <span>{`${t("Sistemas")} `}</span>
          <span>{t("feitos na NOIR")}</span>
        </h1>
        <p className={styles["line"]}>
          {t("Softwares que a gente cria, coloca no ar e melhora todo dia.")}
        </p>
      </header>

      <div className={styles["doors"]}>
        {systems.map((system, position) => (
          <section
            key={system.slug}
            className={styles["door"]}
            aria-labelledby={`door-${system.slug}`}
            data-side={position % 2 === 0 ? "right" : "left"}
            data-tone={system.tone}
            style={filamentStyle(system.tone)}
          >
            <div>
              <p className={styles["mark"]}>
                <SystemGlyph slug={system.slug} />
                {system.name}
              </p>
              <h2 id={`door-${system.slug}`}>
                <a className={styles["enter"]} href={`/sistemas/${system.slug}`}>
                  {system.opening.title.map((line) => t(line)).join(" ")}
                </a>
              </h2>
              <p className={styles["line"]}>{t(system.opening.line)}</p>
              <p className={styles["go"]} aria-hidden="true">
                {`${t("Conhecer o")} ${system.name}`}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 22 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                >
                  <path d="M0 6h20M15 1l5 5-5 5" />
                </svg>
              </p>
            </div>
            <div className={styles["set"]}>
              <StageLight />
              <SystemCast cast={system.opening.cast} priority={position === 0} />
            </div>
          </section>
        ))}
      </div>

      <section className={styles["closing"]} aria-labelledby="closing-title">
        <h2 id="closing-title" className={styles["title"]}>
          {t("Sua operação também pode ter o seu sistema")}
        </h2>
        <p className={styles["line"]}>
          {t("A gente entende a rotina, tira o trabalho repetido e entrega o que a equipe usa.")}
        </p>
        <div className={styles["actions"]}>
          <div>
            <SpectrumContactCta emphasis label="Conversar sobre um sistema" />
          </div>
        </div>
        <div className={styles["world"]} data-whole="true">
          <Image src="/brand/noir-glass.webp" alt="" width={1700} height={615} sizes="100vw" />
        </div>
      </section>

      <SystemsFooter />
    </div>
  );
}
