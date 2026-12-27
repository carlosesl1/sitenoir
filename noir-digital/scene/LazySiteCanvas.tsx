"use client";

import { lazy, Suspense, useEffect, useState } from "react";

import { type HeroGlassVariant, resolveHeroGlassVariant } from "@/scene/hero-glass-variant";
import { resolveSceneQuality, type SceneQuality } from "@/scene/scene-quality";
import { resetSceneReadiness, signalSceneSettled } from "@/scene/scene-readiness";
import { scheduleSiteCanvasBoot, waitForEntrySymbol } from "@/scene/site-canvas-boot";

let siteCanvasModulePromise: ReturnType<typeof loadSiteCanvasModule> | undefined;

function loadSiteCanvasModule() {
  return import("@/scene/SiteCanvas").then((module) => ({ default: module.SiteCanvas }));
}

function preloadSiteCanvasModule() {
  siteCanvasModulePromise ??= loadSiteCanvasModule();
  return siteCanvasModulePromise;
}

const DeferredSiteCanvas = lazy(preloadSiteCanvasModule);

function readConnection(key: "effectiveType" | "saveData"): unknown {
  const connection: unknown = Reflect.get(navigator, "connection");
  return typeof connection === "object" && connection !== null
    ? Reflect.get(connection, key)
    : undefined;
}

function supportsWebGl(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Settles the page without a scene when there is no way or no wish to draw one. */
function resolvePageQuality(): Exclude<SceneQuality, "off"> | null {
  const effectsParameter = new URLSearchParams(window.location.search).get("effects");
  const deviceMemory: unknown = Reflect.get(navigator, "deviceMemory");
  const effectiveType = readConnection("effectiveType");
  const saveData = readConnection("saveData");
  const quality = resolveSceneQuality({
    deviceMemory: typeof deviceMemory === "number" ? deviceMemory : undefined,
    effectiveType: typeof effectiveType === "string" ? effectiveType : undefined,
    effectsParameter,
    hardwareConcurrency: navigator.hardwareConcurrency,
    saveData: typeof saveData === "boolean" ? saveData : undefined,
    supportsWebGl: supportsWebGl(),
  });
  const effectsEnabled = quality !== "off";
  const explicitlyDisabled = effectsParameter === "off";
  document.documentElement.dataset["effects"] = effectsEnabled
    ? "on"
    : explicitlyDisabled
      ? "off"
      : "failed";
  document.documentElement.dataset["effectsQuality"] = quality;
  window.__NOIR_DECOR_READY__ = !effectsEnabled;
  window.__NOIR_CONTACT_READY__ = !effectsEnabled;
  if (effectsEnabled) return quality;
  signalSceneSettled(explicitlyDisabled ? "disabled" : "failed");
  return null;
}

export function LazySiteCanvas({
  ambientOnly = false,
  preloadDuringEntry = false,
}: {
  readonly ambientOnly?: boolean;
  readonly preloadDuringEntry?: boolean;
}) {
  const [quality, setQuality] = useState<SceneQuality | null>(null);
  const [heroGlassVariant, setHeroGlassVariant] = useState<HeroGlassVariant>("canvas-ui");

  if (preloadDuringEntry && typeof window !== "undefined") {
    void preloadSiteCanvasModule();
  }

  useEffect(() => {
    const root = document.documentElement;
    resetSceneReadiness();
    setHeroGlassVariant(resolveHeroGlassVariant(window.location.search));
    let cancelBoot: () => void = () => undefined;
    if (preloadDuringEntry) {
      // Even asking for WebGL holds the page for a moment, so it waits for the symbol as well.
      cancelBoot = waitForEntrySymbol({ activate: () => setQuality(resolvePageQuality()), root });
    } else {
      const pageQuality = resolvePageQuality();
      if (pageQuality) {
        cancelBoot = scheduleSiteCanvasBoot({
          activate: () => setQuality(pageQuality),
          root,
          waitForEntryReveal: false,
        });
      }
    }
    return () => {
      cancelBoot();
      delete root.dataset["effects"];
      delete root.dataset["effectsQuality"];
    };
  }, [preloadDuringEntry]);

  return quality ? (
    <Suspense fallback={null}>
      <DeferredSiteCanvas
        ambientOnly={ambientOnly}
        heroGlassVariant={heroGlassVariant}
        quality={quality}
      />
    </Suspense>
  ) : null;
}
