"use client";

import { useReducedMotion } from "motion/react";
import { type CSSProperties, useCallback, useEffect, useRef, useState } from "react";

import { EntryRevealCanvas, type RevealOrigin } from "@/components/preloader/EntryRevealCanvas";
import {
  NOIR_SYMBOL_FRONTS,
  NOIR_SYMBOL_PATHS,
  NOIR_SYMBOL_VIEW_BOX,
} from "@/components/preloader/noir-symbol-paths";
import { NOIR_SCENE_SETTLED_EVENT } from "@/scene/scene-readiness";

import styles from "./SceneOpening.module.css";

export const SCENE_OPENING_DURATION_MS = 520;

/** `still` is a visit without the scene (no WebGL, or it failed): the symbol stays in its place. */
type OpeningPhase = "waiting" | "opening" | "open" | "still";

function startsUnderRouteTransition(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.dataset["routeTransition"] === "true"
  );
}

/** Settles when the symbol has drawn itself, which CSS may have done before the page woke up. */
async function waitForDrawing(symbol: HTMLElement | null): Promise<void> {
  const animations = symbol?.getAnimations?.({ subtree: true }) ?? [];
  await Promise.allSettled(
    animations
      .filter(({ effect }) => effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY)
      .map(({ finished }) => finished),
  );
}

/**
 * How the home page opens. The words and the button are there from the first paint, with NOIR's symbol drawing itself
 * where the glass letters will stand. The scene opens behind the words once it is drawn, and nothing waits for it.
 */
export function SceneOpening() {
  const reducedMotion = useReducedMotion() ?? false;
  const symbolRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<OpeningPhase>(() =>
    startsUnderRouteTransition() ? "open" : "waiting",
  );
  const [drawn, setDrawn] = useState(false);
  const [maskReady, setMaskReady] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);
  const [origin, setOrigin] = useState<RevealOrigin | undefined>(undefined);
  const markMaskReady = useCallback(() => setMaskReady(true), []);

  useEffect(() => {
    const root = document.documentElement;
    let active = true;
    root.dataset["entryReady"] = "true";
    // The scene is heavy to set up, so it starts once the symbol has finished drawing.
    void waitForDrawing(symbolRef.current).then(() => {
      if (!active) return;
      root.dataset["entrySymbolComplete"] = "true";
      setDrawn(true);
    });
    return () => {
      active = false;
      delete root.dataset["entrySymbolComplete"];
      delete root.dataset["sceneOpen"];
    };
  }, []);

  useEffect(() => {
    const synchronize = () => {
      if (window.__NOIR_READY__ !== true) return;
      if (window.__NOIR_SCENE_STATUS__ === "ready") setSceneReady(true);
      else setPhase((current) => (current === "waiting" ? "still" : current));
    };
    synchronize();
    window.addEventListener(NOIR_SCENE_SETTLED_EVENT, synchronize);
    return () => window.removeEventListener(NOIR_SCENE_SETTLED_EVENT, synchronize);
  }, []);

  useEffect(() => {
    if (phase !== "waiting" || !sceneReady) return;
    if (reducedMotion) {
      setPhase("open");
      return;
    }
    if (!maskReady) return;

    const box = symbolRef.current?.getBoundingClientRect();
    if (box && box.width > 0) {
      setOrigin([
        (box.left + box.width / 2) / window.innerWidth,
        (box.top + box.height / 2) / window.innerHeight,
      ]);
    }
    setPhase("opening");
  }, [maskReady, phase, reducedMotion, sceneReady]);

  useEffect(() => {
    if (phase !== "opening") return;
    const timer = window.setTimeout(() => setPhase("open"), SCENE_OPENING_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [phase]);

  useEffect(() => {
    if (phase === "open") document.documentElement.dataset["sceneOpen"] = "true";
  }, [phase]);

  if (phase === "open") return null;

  return (
    <div aria-hidden="true" data-scene-opening={phase}>
      {phase === "still" ? null : (
        <div className={styles["cover"]}>
          <div className={styles["surface"]} />
          {drawn ? (
            <EntryRevealCanvas
              active={phase === "opening"}
              className={styles["mask"]}
              deferInitialization
              durationMs={SCENE_OPENING_DURATION_MS}
              onReady={markMaskReady}
              skipInitialization={reducedMotion}
              {...(origin ? { origin } : {})}
            />
          ) : null}
        </div>
      )}
      <div ref={symbolRef} className={styles["symbol"]}>
        <svg className={styles["glow"]} viewBox={NOIR_SYMBOL_VIEW_BOX} aria-hidden="true">
          {NOIR_SYMBOL_PATHS.map((path) => (
            <path d={path} key={path} />
          ))}
        </svg>
        <svg className={styles["drawing"]} viewBox={NOIR_SYMBOL_VIEW_BOX} aria-hidden="true">
          <g className={styles["ghost"]}>
            {NOIR_SYMBOL_PATHS.map((path) => (
              <path d={path} key={path} />
            ))}
          </g>
          {NOIR_SYMBOL_FRONTS.map((front) => (
            <path
              className={styles["line"]}
              d={NOIR_SYMBOL_PATHS[front.contour]}
              key={front.name}
              pathLength="1"
              style={{ "--from": front.seed, "--run": front.end - front.seed } as CSSProperties}
            />
          ))}
          <g className={styles["fill"]}>
            {NOIR_SYMBOL_PATHS.map((path) => (
              <path d={path} key={path} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  );
}
