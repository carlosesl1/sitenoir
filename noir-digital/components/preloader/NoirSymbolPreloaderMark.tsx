"use client";

import { useLayoutEffect, useRef } from "react";

import {
  NOIR_SYMBOL_FRONTS,
  NOIR_SYMBOL_PATHS,
  NOIR_SYMBOL_VIEW_BOX,
} from "@/components/preloader/noir-symbol-paths";
import {
  advanceNoirSymbolClock,
  NOIR_SYMBOL_DURATION_MS,
  resolveNoirSymbolFrame,
} from "@/components/preloader/noir-symbol-preloader-timeline";

import styles from "./NoirSymbolPreloaderMark.module.css";

const CENTER_X = 82;
const CENTER_Y = 93;
const SPIRAL_SWING = 2.4;
const TRAIL_DOTS = ["one", "two", "three", "four", "five"] as const;

type NoirSymbolPreloaderMarkProps = {
  readonly onComplete: () => void;
  readonly reducedMotion: boolean;
};

function smooth(value: number): number {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

function spiralPoint(frontIndex: number, progress: number): { x: number; y: number } {
  const front = NOIR_SYMBOL_FRONTS[frontIndex];
  if (!front) throw new RangeError(`Unknown NOIR symbol front: ${frontIndex}`);
  const eased = 1 - (1 - progress) ** 3;
  const targetAngle = Math.atan2(front.y - CENTER_Y, front.x - CENTER_X);
  const targetRadius = Math.hypot(front.x - CENTER_X, front.y - CENTER_Y);
  const radius = targetRadius * (0.03 + 0.97 * eased);
  const angle = targetAngle - (1 - eased) * SPIRAL_SWING;

  return {
    x: CENTER_X + Math.cos(angle) * radius,
    y: CENTER_Y + Math.sin(angle) * radius,
  };
}

const SPIRAL_PATHS = NOIR_SYMBOL_FRONTS.map((_, frontIndex) => {
  const points = Array.from({ length: 49 }, (__, pointIndex) =>
    spiralPoint(frontIndex, pointIndex / 48),
  );
  return `M${points.map((point) => `${point.x.toFixed(3)} ${point.y.toFixed(3)}`).join("L")}`;
});

function setCircle(
  element: SVGCircleElement | null | undefined,
  x: number,
  y: number,
  opacity: number,
) {
  if (!element) return;
  element.setAttribute("cx", String(x));
  element.setAttribute("cy", String(y));
  element.style.opacity = String(opacity);
}

export function NoirSymbolPreloaderMark({
  onComplete,
  reducedMotion,
}: NoirSymbolPreloaderMarkProps) {
  const rootRef = useRef<SVGSVGElement>(null);
  const sourceRefs = useRef<(SVGPathElement | null)[]>([]);
  const mainRefs = useRef<(SVGPathElement | null)[]>([]);
  const chaseRefs = useRef<(SVGPathElement | null)[]>([]);
  const glowRefs = useRef<(SVGPathElement | null)[]>([]);
  const flashRefs = useRef<(SVGPathElement | null)[]>([]);
  const emissaryRefs = useRef<(SVGCircleElement | null)[]>([]);
  const emissaryHaloRefs = useRef<(SVGCircleElement | null)[]>([]);
  const emissaryTrailRefs = useRef<(SVGPathElement | null)[]>([]);
  const tipRefs = useRef<(SVGCircleElement | null)[]>([]);
  const tipHaloRefs = useRef<(SVGCircleElement | null)[]>([]);
  const tipTrailRefs = useRef<(SVGCircleElement | null)[][]>([]);
  const heartCoreRef = useRef<SVGCircleElement>(null);
  const heartHaloRef = useRef<SVGCircleElement>(null);
  const fillRef = useRef<SVGGElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useLayoutEffect(() => {
    const root = rootRef.current;
    const fill = fillRef.current;
    if (!root || !fill) return;

    let animationFrame = 0;
    let didComplete = false;
    let disposed = false;

    const complete = (fallback = false) => {
      if (didComplete || disposed) return;
      didComplete = true;
      root.dataset["symbolPhase"] = "complete";
      root.dataset["symbolComplete"] = "true";
      if (fallback) root.dataset["symbolFallback"] = "true";
      fill.style.opacity = "1";
      onCompleteRef.current();
    };

    if (reducedMotion) {
      complete();
      return () => {
        disposed = true;
      };
    }

    try {
      const lengths = sourceRefs.current.map((path) => path?.getTotalLength() ?? 0);
      if (lengths.length !== NOIR_SYMBOL_PATHS.length || lengths.some((length) => length <= 0)) {
        throw new Error("NOIR symbol paths could not be measured");
      }

      let elapsedMs = 0;
      let previousFrameAt: number | null = null;
      const renderFrame = (now: number) => {
        if (disposed) return;
        elapsedMs = advanceNoirSymbolClock(elapsedMs, previousFrameAt, now);
        previousFrameAt = now;
        const frame = resolveNoirSymbolFrame(elapsedMs);
        root.dataset["symbolPhase"] = frame.phase;
        root.dataset["symbolComplete"] = String(frame.complete);

        setCircle(heartCoreRef.current, CENTER_X, CENTER_Y, frame.heartOpacity * 0.95);
        setCircle(heartHaloRef.current, CENTER_X, CENTER_Y, frame.heartOpacity * 0.5);

        NOIR_SYMBOL_FRONTS.forEach((front, frontIndex) => {
          const contourLength = lengths[front.contour];
          if (!contourLength) return;
          const seedAt = contourLength * front.seed;
          const segmentLength = contourLength * (front.end - front.seed);
          const drawnLength = Math.max(0.001, segmentLength * frame.drawProgress);
          const dash = `${drawnLength} ${Math.max(0.001, contourLength - drawnLength)}`;
          const dashOffset = String(-seedAt);

          [
            mainRefs.current[frontIndex],
            chaseRefs.current[frontIndex],
            glowRefs.current[frontIndex],
          ]
            .filter((path): path is SVGPathElement => Boolean(path))
            .forEach((path) => {
              path.style.strokeDasharray = dash;
              path.style.strokeDashoffset = dashOffset;
            });

          const drawingOpacity = frame.drawProgress > 0 && frame.drawProgress < 1 ? 1 : 0;
          const main = mainRefs.current[frontIndex];
          const chase = chaseRefs.current[frontIndex];
          const glow = glowRefs.current[frontIndex];
          if (main) main.style.opacity = frame.drawProgress > 0 ? "1" : "0";
          if (chase) chase.style.opacity = frame.drawProgress > 0 ? "0.14" : "0";
          if (glow) glow.style.opacity = frame.drawProgress > 0 ? "0.1" : "0";

          const flight = frame.flightProgress[frontIndex] ?? 0;
          const emissaryPoint = spiralPoint(frontIndex, flight);
          const emissaryOpacity = frame.phase === "flight" ? 0.92 * smooth(flight * 6) : 0;
          setCircle(
            emissaryRefs.current[frontIndex],
            emissaryPoint.x,
            emissaryPoint.y,
            emissaryOpacity,
          );
          setCircle(
            emissaryHaloRefs.current[frontIndex],
            emissaryPoint.x,
            emissaryPoint.y,
            emissaryOpacity * 0.55,
          );
          const emissaryTrail = emissaryTrailRefs.current[frontIndex];
          if (emissaryTrail) {
            const trailLength = Math.min(0.24, flight);
            emissaryTrail.style.strokeDasharray = `${trailLength} ${1 - trailLength}`;
            emissaryTrail.style.strokeDashoffset = String(trailLength - flight);
            emissaryTrail.style.opacity = String(emissaryOpacity * 0.42);
          }

          const measurePath = sourceRefs.current[front.contour];
          if (measurePath && drawingOpacity > 0) {
            const tipAt = seedAt + segmentLength * frame.drawProgress;
            const point = measurePath.getPointAtLength(tipAt);
            const tipOpacity =
              0.95 *
              smooth(frame.drawProgress * 9) *
              (1 - smooth((frame.drawProgress - 0.94) / 0.06));
            setCircle(tipRefs.current[frontIndex], point.x, point.y, tipOpacity);
            setCircle(tipHaloRefs.current[frontIndex], point.x, point.y, tipOpacity * 0.55);

            const delta = Math.min(contourLength * 0.02, 1.9);
            tipTrailRefs.current[frontIndex]?.forEach((dot, dotIndex) => {
              const trailAt = Math.max(seedAt, tipAt - (dotIndex + 1) * delta);
              const trailPoint = measurePath.getPointAtLength(trailAt);
              setCircle(
                dot,
                trailPoint.x,
                trailPoint.y,
                tipOpacity * 0.4 * (1 - (dotIndex + 1) / 6),
              );
            });
          } else {
            setCircle(tipRefs.current[frontIndex], front.x, front.y, 0);
            setCircle(tipHaloRefs.current[frontIndex], front.x, front.y, 0);
            tipTrailRefs.current[frontIndex]?.forEach((dot) => {
              if (dot) dot.style.opacity = "0";
            });
          }
        });

        flashRefs.current.forEach((flash, contourIndex) => {
          if (!flash) return;
          const contourLength = lengths[contourIndex];
          if (!contourLength) return;
          const windowLength = contourLength * 0.13;
          flash.style.strokeDasharray = `${windowLength} ${contourLength - windowLength}`;
          flash.style.strokeDashoffset = String(
            windowLength / 2 - contourLength * frame.ignitionProgress,
          );
          flash.style.opacity = String(Math.sin(Math.PI * frame.ignitionProgress) ** 0.7 * 0.82);
        });

        fill.style.opacity = String(frame.fillOpacity);

        if (frame.complete || elapsedMs >= NOIR_SYMBOL_DURATION_MS) {
          complete();
          return;
        }
        animationFrame = window.requestAnimationFrame(renderFrame);
      };

      animationFrame = window.requestAnimationFrame(renderFrame);
    } catch {
      complete(true);
    }

    return () => {
      disposed = true;
      if (animationFrame) window.cancelAnimationFrame(animationFrame);
    };
  }, [reducedMotion]);

  return (
    <svg
      aria-hidden="true"
      className={styles["mark"]}
      data-symbol-complete={String(reducedMotion)}
      data-symbol-phase={reducedMotion ? "complete" : "void"}
      data-testid="noir-symbol-preloader"
      ref={rootRef}
      viewBox={NOIR_SYMBOL_VIEW_BOX}
    >
      <defs>
        <filter id="noir-symbol-preloader-bloom" x="-35%" y="-35%" width="170%" height="170%">
          <feGaussianBlur stdDeviation="2.7" />
        </filter>
      </defs>

      <g className={styles["source"]}>
        {NOIR_SYMBOL_PATHS.map((path, contourIndex) => (
          <path
            d={path}
            data-symbol-source=""
            key={path}
            ref={(node) => {
              sourceRefs.current[contourIndex] = node;
            }}
          />
        ))}
      </g>

      <g className={styles["ghost"]} data-symbol-layer="ghost">
        {NOIR_SYMBOL_PATHS.map((path) => (
          <path d={path} key={path} />
        ))}
      </g>

      <g data-symbol-layer="draw">
        {NOIR_SYMBOL_FRONTS.map((front, frontIndex) => (
          <g key={front.name}>
            <path
              className={styles["chase"]}
              d={NOIR_SYMBOL_PATHS[front.contour]}
              ref={(node) => {
                chaseRefs.current[frontIndex] = node;
              }}
            />
            <path
              className={styles["glow"]}
              d={NOIR_SYMBOL_PATHS[front.contour]}
              filter="url(#noir-symbol-preloader-bloom)"
              ref={(node) => {
                glowRefs.current[frontIndex] = node;
              }}
            />
            <path
              className={styles["main"]}
              d={NOIR_SYMBOL_PATHS[front.contour]}
              ref={(node) => {
                mainRefs.current[frontIndex] = node;
              }}
            />
          </g>
        ))}
      </g>

      <g
        className={styles["bloom"]}
        data-symbol-layer="bloom"
        filter="url(#noir-symbol-preloader-bloom)"
      >
        {NOIR_SYMBOL_PATHS.map((path, contourIndex) => (
          <path
            className={styles["flash"]}
            d={path}
            key={path}
            ref={(node) => {
              flashRefs.current[contourIndex] = node;
            }}
          />
        ))}
        {NOIR_SYMBOL_FRONTS.map((front, frontIndex) => (
          <circle
            className={styles["emissaryHalo"]}
            data-symbol-emissary-halo=""
            key={`emissary-halo-${front.name}`}
            r="2.3"
            ref={(node) => {
              emissaryHaloRefs.current[frontIndex] = node;
            }}
          />
        ))}
        {NOIR_SYMBOL_FRONTS.map((front, frontIndex) => (
          <circle
            className={styles["tipHalo"]}
            data-symbol-tip-halo=""
            key={`tip-halo-${front.name}`}
            r="2.3"
            ref={(node) => {
              tipHaloRefs.current[frontIndex] = node;
            }}
          />
        ))}
        <circle
          className={styles["heartHalo"]}
          cx={CENTER_X}
          cy={CENTER_Y}
          r="5.4"
          ref={heartHaloRef}
        />
      </g>

      <g data-symbol-layer="tips">
        {NOIR_SYMBOL_FRONTS.map((front, frontIndex) => (
          <g key={`moving-${front.name}`}>
            <path
              className={styles["emissaryTrail"]}
              d={SPIRAL_PATHS[frontIndex]}
              data-symbol-emissary-trail=""
              pathLength="1"
              ref={(node) => {
                emissaryTrailRefs.current[frontIndex] = node;
              }}
            />
            <circle
              className={styles["emissary"]}
              data-symbol-emissary={front.name}
              r="0.78"
              ref={(node) => {
                emissaryRefs.current[frontIndex] = node;
              }}
            />
            <circle
              className={styles["tip"]}
              data-symbol-tip={front.name}
              r="0.88"
              ref={(node) => {
                tipRefs.current[frontIndex] = node;
              }}
            />
            {TRAIL_DOTS.map((dotName, dotIndex) => (
              <circle
                className={styles["trailDot"]}
                data-symbol-trail-dot=""
                key={`${front.name}-trail-${dotName}`}
                r={0.7 * (1 - (dotIndex + 1) / 7)}
                ref={(node) => {
                  if (!tipTrailRefs.current[frontIndex]) tipTrailRefs.current[frontIndex] = [];
                  tipTrailRefs.current[frontIndex][dotIndex] = node;
                }}
              />
            ))}
          </g>
        ))}
        <circle
          className={styles["heart"]}
          cx={CENTER_X}
          cy={CENTER_Y}
          r="1.8"
          ref={heartCoreRef}
        />
      </g>

      <g className={styles["fill"]} data-symbol-layer="fill" ref={fillRef}>
        {NOIR_SYMBOL_PATHS.map((path) => (
          <path d={path} key={path} />
        ))}
      </g>

      <g
        className={styles["waitingBloom"]}
        data-symbol-layer="waiting-bloom"
        filter="url(#noir-symbol-preloader-bloom)"
      >
        {NOIR_SYMBOL_PATHS.map((path) => (
          <path d={path} key={path} />
        ))}
      </g>
    </svg>
  );
}
