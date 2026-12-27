"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { PointerCoordinates } from "@/components/controls/PointerCoordinates";

import styles from "./Header.module.css";

const VISUAL_TEST_MODE = process.env["NEXT_PUBLIC_VISUAL_TEST_MODE"] === "1";
const BRAZIL_TIME_FORMATTER = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "America/Sao_Paulo",
});

function readBrazilTime(): string {
  return VISUAL_TEST_MODE ? "00:00" : BRAZIL_TIME_FORMATTER.format(new Date());
}

// The page is exported once and opened for days: only the browser knows the time, so the export has none.
function readExportedTime(): null {
  return null;
}

// Read every second so the minute turns on time. React only redraws when the text changes.
function subscribeToClock(onTick: () => void): () => void {
  const timer = window.setInterval(onTick, 1_000);
  return () => window.clearInterval(timer);
}

export function HeaderStatus({ hidden = false }: { readonly hidden?: boolean } = {}) {
  const clock = useSyncExternalStore(subscribeToClock, readBrazilTime, readExportedTime);
  const [contactActive, setContactActive] = useState(false);

  useEffect(() => {
    const contact = document.querySelector("#contact");
    if (!contact || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setContactActive(entry?.isIntersecting ?? false),
      { threshold: 0 },
    );
    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  const className =
    contactActive || hidden
      ? `${styles["statusBar"]} ${styles["hiddenStatus"]}`
      : styles["statusBar"];

  return (
    <div className={className} aria-hidden={contactActive || hidden}>
      <span className={styles["clock"]}>
        {clock ? (
          <>
            <span className={styles["desktopClockPrefix"]}>GMT-3 BR </span>
            {clock}
          </>
        ) : null}
      </span>
      <PointerCoordinates className={styles["statusCoordinates"]} />
    </div>
  );
}
