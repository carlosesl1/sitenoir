"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

import { PointerCoordinates } from "@/components/controls/PointerCoordinates";
import { WEATHER_FALLBACK, type WeatherResult } from "@/features/weather/weather";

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

function isWeatherResult(value: unknown): value is WeatherResult {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  return (
    Number.isFinite(Reflect.get(value, "temperature")) && Reflect.get(value, "location") === "BR"
  );
}

export function HeaderStatus({ hidden = false }: { readonly hidden?: boolean } = {}) {
  const clock = useSyncExternalStore(subscribeToClock, readBrazilTime, readExportedTime);
  const [weather, setWeather] = useState<WeatherResult>(WEATHER_FALLBACK);
  const [contactActive, setContactActive] = useState(false);

  useEffect(() => {
    if (VISUAL_TEST_MODE) return;
    const abortController = new AbortController();
    if (typeof window.fetch === "function") {
      void window
        .fetch("/api/weather", { cache: "no-store", signal: abortController.signal })
        .then((response) => response.json())
        .then((payload: unknown) => {
          if (isWeatherResult(payload)) setWeather(payload);
        })
        .catch((error: unknown) => {
          if (!(error instanceof DOMException && error.name === "AbortError")) {
            setWeather(WEATHER_FALLBACK);
          }
        });
    }

    return () => abortController.abort();
  }, []);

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
            {clock} {weather.temperature}°C
          </>
        ) : null}
      </span>
      <PointerCoordinates className={styles["statusCoordinates"]} />
    </div>
  );
}
