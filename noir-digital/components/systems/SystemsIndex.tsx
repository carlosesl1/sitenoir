"use client";

import { SpectrumContactCta } from "@/components/contact/SpectrumContactCta";
import type { SystemProduct } from "@/data/systems";
import { useLanguage } from "@/features/i18n/LanguageProvider";

import { SystemCard } from "./SystemCard";
import styles from "./Systems.module.css";
import { SystemsFooter } from "./SystemsFooter";

export function SystemsIndex({ systems }: { readonly systems: readonly SystemProduct[] }) {
  const { t } = useLanguage();
  return (
    <div className={styles["page"]}>
      <header className={styles["hero"]}>
        <div className={styles["heroLabel"]}>
          <span>{t("SISTEMAS")}</span>
          <span>{t("NOIR DIGITAL")}</span>
        </div>

        <div className={styles["heroTitle"]}>
          <h1>{t("Sistemas")}</h1>
          <p className={styles["lead"]}>
            {t(
              "Softwares que a NOIR cria, coloca no ar e melhora todo dia. Cada um começou num problema real, nosso ou de quem trabalha com a gente.",
            )}
          </p>
        </div>

        <dl className={styles["heroMeta"]}>
          <div>
            <dt>{t("Sistemas")}</dt>
            <dd>{String(systems.length).padStart(2, "0")}</dd>
          </div>
          <div>
            <dt>{t("Criado por")}</dt>
            <dd>{t("NOIR DIGITAL")}</dd>
          </div>
        </dl>
      </header>

      <section className={styles["listing"]} aria-labelledby="systems-list-heading">
        <h2 id="systems-list-heading" className={styles["sectionLabel"]}>
          {t("Nossos sistemas")}
        </h2>
        <ol className={styles["systemGrid"]}>
          {systems.map((system, index) => (
            <li key={system.slug}>
              <SystemCard headingLevel="h3" index={index} system={system} />
            </li>
          ))}
        </ol>
      </section>

      <aside className={styles["closing"]}>
        <p className={styles["closingLabel"]}>{t("Sob medida")}</p>
        <p className={styles["closingTitle"]}>{t("Sua operação também pode ter o seu sistema.")}</p>
        <p className={styles["closingCopy"]}>
          {t(
            "Usamos o mesmo processo para construir softwares sob medida: entender a rotina, tirar o trabalho repetido e entregar algo que a equipe usa de verdade.",
          )}
        </p>
        <div className={styles["closingActions"]}>
          <div className={styles["ctaSlot"]}>
            <SpectrumContactCta emphasis label="Conversar sobre um sistema" />
          </div>
        </div>
      </aside>

      <SystemsFooter />
    </div>
  );
}
