"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { SpectrumContactCta } from "@/components/contact/SpectrumContactCta";
import { filamentStyle } from "@/components/filament/FilamentPaths";
import type { SystemProduct } from "@/data/systems";
import { useLanguage } from "@/features/i18n/LanguageProvider";

import { ArrowTile } from "./ArrowTile";
import { SystemCard } from "./SystemCard";
import { SystemGlyph } from "./SystemGlyph";
import styles from "./Systems.module.css";
import { SystemsFooter } from "./SystemsFooter";

type IndexedSystem = { readonly index: number; readonly system: SystemProduct };

export function SystemArticle({
  current,
  others,
}: {
  readonly current: IndexedSystem;
  readonly others: readonly IndexedSystem[];
}) {
  const { t } = useLanguage();
  const { index, system } = current;
  return (
    <article className={styles["page"]}>
      <header className={styles["hero"]}>
        <div className={styles["heroLabel"]}>
          <a className={styles["backLink"]} href="/sistemas">
            <ArrowTile direction="left" />
            <span>{t("Sistemas")}</span>
          </a>
          <span>{t(system.category)}</span>
        </div>

        <div className={styles["heroTitle"]}>
          <h1>{system.name}</h1>
          <p className={styles["headline"]}>{t(system.headline)}</p>
          <p className={styles["lead"]}>{t(system.description)}</p>
        </div>

        <div className={styles["heroVisual"]} aria-hidden="true" style={filamentStyle(system.tone)}>
          <SystemGlyph slug={system.slug} className={styles["heroGlyph"]} />
          <span className={styles["heroVisualFooter"]}>
            <span>{system.name}</span>
            <span>
              {String(index + 1).padStart(2, "0")}/{String(others.length + 1).padStart(2, "0")}
            </span>
          </span>
        </div>

        <dl className={`${styles["heroMeta"]} ${styles["heroMetaNarrow"]}`}>
          <div>
            <dt>{t("Status")}</dt>
            <dd>{t(system.status)}</dd>
          </div>
          <div>
            <dt>{t("Criado por")}</dt>
            <dd>{t("NOIR DIGITAL")}</dd>
          </div>
          {system.website ? (
            <div>
              <dt>{t("Site")}</dt>
              <dd>
                <a href={system.website.href}>{system.website.domain}</a>
              </dd>
            </div>
          ) : null}
        </dl>
      </header>

      <section className={styles["gallery"]} aria-labelledby="system-screens">
        <h2 id="system-screens" className={styles["sectionLabel"]}>
          {t("Telas")}
        </h2>
        <div className={styles["screens"]}>
          {system.screens.map((screen, position) => (
            <figure
              key={screen.src}
              className={styles["screen"]}
              data-device={screen.device}
              style={{ "--screen-ratio": screen.width / screen.height } as CSSProperties}
            >
              <Image
                src={screen.src}
                alt={t(screen.alt)}
                width={screen.width}
                height={screen.height}
                priority={position === 0}
                sizes={
                  screen.device === "desktop"
                    ? "(max-width: 767px) calc(100vw - 42px), 72vw"
                    : "(max-width: 767px) 50vw, 24vw"
                }
              />
            </figure>
          ))}
        </div>
        <p className={styles["screensNote"]}>{t(system.screensNote)}</p>
      </section>

      <section className={styles["section"]} aria-labelledby="system-overview">
        <h2 id="system-overview" className={styles["sectionHeading"]}>
          {t("Visão geral")}
        </h2>
        <div className={styles["sectionBody"]}>
          <dl className={styles["overview"]}>
            <div>
              <dt>{t("Para quem é")}</dt>
              <dd>{t(system.audience)}</dd>
            </div>
            <div>
              <dt>{t("O que resolve")}</dt>
              <dd>{t(system.problem)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className={styles["section"]} aria-labelledby="system-features">
        <h2 id="system-features" className={styles["sectionHeading"]}>
          {t("O que faz")}
        </h2>
        <div className={styles["sectionBody"]}>
          <ol className={styles["featureGrid"]}>
            {system.features.map((feature, position) => (
              <li key={feature.title} className={styles["feature"]}>
                <p className={styles["featureNumber"]}>{String(position + 1).padStart(2, "0")}</p>
                <h3>{t(feature.title)}</h3>
                <p>{t(feature.body)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles["section"]} aria-labelledby="system-steps">
        <h2 id="system-steps" className={styles["sectionHeading"]}>
          {t("Como funciona")}
        </h2>
        <div className={styles["sectionBody"]}>
          <ol className={styles["steps"]}>
            {system.steps.map((step) => (
              <li key={step.title}>
                <div>
                  <strong>{t(step.title)}</strong>
                  <p>{t(step.body)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles["section"]} aria-labelledby="system-platforms">
        <h2 id="system-platforms" className={styles["sectionHeading"]}>
          {t("Onde funciona")}
        </h2>
        <div className={styles["sectionBody"]}>
          <ul className={styles["platforms"]}>
            {system.platforms.map((platform) => (
              <li key={platform}>{t(platform)}</li>
            ))}
          </ul>
        </div>
      </section>

      <aside className={styles["closing"]}>
        <p className={styles["closingLabel"]}>{t("Próximo passo")}</p>
        <p className={styles["closingTitle"]}>{t(system.closing.title)}</p>
        <p className={styles["closingCopy"]}>{t(system.closing.body)}</p>
        <div className={styles["closingActions"]}>
          <div className={styles["ctaSlot"]}>
            <SpectrumContactCta
              emphasis
              label={system.closing.action}
              {...(system.closing.href ? { href: system.closing.href } : {})}
            />
          </div>
          {system.website ? (
            <div className={styles["ctaSlot"]}>
              <SpectrumContactCta
                href={system.website.href}
                label={system.website.label}
                variant="secondary"
              />
            </div>
          ) : null}
        </div>
      </aside>

      {others.length > 0 ? (
        <section className={styles["related"]} aria-labelledby="system-related">
          <h2 id="system-related" className={styles["sectionLabel"]}>
            {t("Outros sistemas")}
          </h2>
          <ul className={styles["systemGrid"]}>
            {others.map((other) => (
              <li key={other.system.slug}>
                <SystemCard headingLevel="h3" index={other.index} system={other.system} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <SystemsFooter />
    </article>
  );
}
