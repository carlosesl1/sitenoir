"use client";

import { AnimatePresence } from "motion/react";
import { useRef, useState } from "react";
import { FloatingWhatsApp } from "@/components/contact/FloatingWhatsApp";
import { LanguageButton } from "@/components/controls/LanguageButton";

import { HeaderStatus } from "@/components/header/HeaderStatus";
import { MobileMenu } from "@/components/header/MobileMenu";
import { useLanguage } from "@/features/i18n/LanguageProvider";
import { usePrincipleScene } from "@/features/principles/PrincipleSceneProvider";
import { useScroll } from "@/features/scroll/ScrollProvider";
import { type SectionTarget, sectionSelector } from "@/features/scroll/scroll-targets";

import styles from "./Header.module.css";

interface SiteHeaderProps {
  /** The page opens with a contact action on screen, so the floating WhatsApp button waits for it to leave. */
  readonly contactOnFirstScreen?: boolean;
  readonly sectionLinksBase?: string;
}

export function SiteHeader({
  contactOnFirstScreen = false,
  sectionLinksBase,
}: SiteHeaderProps = {}) {
  const { t } = useLanguage();
  const { scrollTo } = useScroll();
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuLayerActive, setMenuLayerActive] = useState(false);
  const principleScene = usePrincipleScene();
  const menuTriggerRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    setMenuOpen(false);
    menuTriggerRef.current?.focus();
  };

  const navigate = (target: SectionTarget) => {
    scrollTo(target);
    closeMenu();
  };

  return (
    <header
      className={
        principleScene.fullscreen
          ? `${styles["header"]} ${styles["designScene"]}`
          : styles["header"]
      }
    >
      <div className={styles["headerGrid"]}>
        <a
          className={styles["brand"]}
          href={sectionLinksBase ?? "#home"}
          aria-label={t("NOIR DIGITAL")}
        >
          <span>{t("NOIR DIGITAL")}</span>
          <span className={styles["brandDescriptor"]} aria-hidden="true">
            {t("Foundation / 00")}
          </span>
        </a>

        <nav className={styles["desktopNavigation"]} aria-label={t("Principal")}>
          {sectionLinksBase ? (
            <>
              <a
                className={styles["control"]}
                href={`${sectionLinksBase}${sectionSelector("work")}`}
              >
                {t("Serviços")}
              </a>
              <a className={styles["control"]} href="/sistemas">
                {t("Sistemas")}
              </a>
              <a className={styles["control"]} href="/blog">
                {t("Blog")}
              </a>
              <a className={styles["control"]} href="/contato">
                {t("Contato")}
              </a>
            </>
          ) : (
            <>
              <button className={styles["control"]} type="button" onClick={() => scrollTo("work")}>
                {t("Serviços")}
              </button>
              <a className={styles["control"]} href="/sistemas">
                {t("Sistemas")}
              </a>
              <a className={styles["control"]} href="/blog">
                {t("Blog")}
              </a>
              <a className={styles["control"]} href="/contato">
                {t("Contato")}
              </a>
            </>
          )}
          <LanguageButton className={styles["control"]} />
        </nav>

        <button
          ref={menuTriggerRef}
          className={styles["menuTrigger"]}
          data-open={menuOpen}
          type="button"
          aria-label={t(menuOpen ? "Fechar menu" : "Abrir menu")}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => {
            if (!menuOpen) setMenuLayerActive(true);
            setMenuOpen((isOpen) => !isOpen);
          }}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence onExitComplete={() => setMenuLayerActive(false)}>
        {menuOpen ? (
          <MobileMenu
            key="mobile-menu"
            {...(sectionLinksBase ? { sectionLinksBase } : {})}
            onClose={closeMenu}
            onNavigate={navigate}
          />
        ) : null}
      </AnimatePresence>
      {sectionLinksBase ? null : <HeaderStatus hidden={menuLayerActive} />}
      <FloatingWhatsApp contactOnFirstScreen={contactOnFirstScreen} hidden={menuLayerActive} />
    </header>
  );
}
