"use client";

import { SpectrumContactCta } from "@/components/contact/SpectrumContactCta";
import { filamentStyle } from "@/components/filament/FilamentPaths";
import { Device } from "@/components/stage/Device";
import { Moment } from "@/components/stage/Moment";
import type { Picture } from "@/components/stage/Picture";
import { Spark } from "@/components/stage/Spark";
import styles from "@/components/stage/Stage.module.css";
import { StageLight } from "@/components/stage/StageLight";
import { StagePicture } from "@/components/stage/StagePicture";
import type { SystemProduct } from "@/data/systems";
import { useLanguage } from "@/features/i18n/LanguageProvider";
import { SystemCast } from "./SystemCast";
import { SystemGlyph } from "./SystemGlyph";
import { SystemsFooter } from "./SystemsFooter";

export function SystemPage({
  others,
  system,
}: {
  readonly others: readonly SystemProduct[];
  readonly system: SystemProduct;
}) {
  const { t } = useLanguage();
  const picture = (source: Picture): Picture => ({
    ...source,
    alt: source.alt ? t(source.alt) : "",
  });
  const { closing, opening, scene, tour } = system;
  const action = (
    <SpectrumContactCta
      emphasis
      label={closing.action}
      {...(closing.href ? { href: closing.href } : {})}
    />
  );

  return (
    <article className={styles["page"]} data-tone={system.tone} style={filamentStyle(system.tone)}>
      <header className={styles["hero"]}>
        <p className={styles["mark"]}>
          <SystemGlyph slug={system.slug} />
          {system.name}
        </p>
        <h1 className={styles["title"]}>
          {opening.title.map((line) => (
            <span key={line}>{`${t(line)} `}</span>
          ))}
        </h1>
        <p className={styles["line"]}>{t(opening.line)}</p>
        <div className={styles["actions"]}>
          <div>{action}</div>
          {opening.link ? (
            <a className={styles["quiet"]} href={opening.link.href}>
              {t(opening.link.label)}
            </a>
          ) : null}
        </div>
        <div className={styles["cast"]}>
          <StageLight />
          <SystemCast cast={opening.cast} priority />
        </div>
      </header>

      <section className={styles["tour"]} aria-labelledby="tour-title">
        <div className={styles["heading"]}>
          <h2 id="tour-title" className={styles["title"]}>
            {t(tour.title)}
          </h2>
          <p className={styles["line"]}>{t(tour.line)}</p>
        </div>
        <ol className={styles["moments"]}>
          {tour.moments.map((moment) => (
            <Moment
              key={moment.title}
              {...moment}
              title={t(moment.title)}
              {...(moment.line ? { line: t(moment.line) } : {})}
              photo={picture(moment.photo)}
              piece={picture(moment.piece)}
            />
          ))}
        </ol>
      </section>

      {scene ? (
        <section className={styles["scene"]} aria-labelledby="scene-title">
          <div>
            <h2 id="scene-title" className={styles["title"]}>
              {t(scene.title)}
            </h2>
            <p className={styles["line"]}>{t(scene.line)}</p>
          </div>
          <div className={styles["set"]}>
            <StageLight />
            <div className={styles["rim"]}>
              <div className={styles["frame"]}>
                <StagePicture
                  className={styles["photo"]}
                  focus={scene.focus}
                  picture={scene.photo}
                />
              </div>
            </div>
            <Spark />
            {scene.phone ? <Device kind="phone" screen={picture(scene.phone)} /> : null}
            {scene.piece ? (
              <div className={styles["piece"]}>
                <StagePicture picture={picture(scene.piece)} />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className={styles["closing"]} aria-labelledby="closing-title">
        <h2 id="closing-title" className={styles["title"]}>
          {t(closing.title)}
        </h2>
        <p className={styles["line"]}>{t(closing.line)}</p>
        <div className={styles["actions"]}>
          <div>{action}</div>
        </div>
        <div className={styles["world"]}>
          <StagePicture focus={closing.focus} picture={closing.photo} />
        </div>
      </section>
      <SystemsFooter note={system.note} others={others} />
    </article>
  );
}
