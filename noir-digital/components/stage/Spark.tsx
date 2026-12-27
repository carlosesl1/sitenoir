import { useId } from "react";

import styles from "./Stage.module.css";

/** The three rays of the glass on the home page, each opening from white into the spectrum. */
const RAYS = [
  { angle: 0, from: "green", to: "violet" },
  { angle: 60, from: "blue", to: "red" },
  { angle: -60, from: "violet", to: "orange" },
] as const;

/** A prismatic star: where the light catches an edge. */
export function Spark() {
  const id = useId().replace(/[^\w-]/g, "");
  return (
    <svg className={styles["spark"]} viewBox="-50 -50 100 100" aria-hidden="true" focusable="false">
      <defs>
        {RAYS.map(({ angle, from, to }) => (
          <linearGradient
            key={angle}
            id={`ray-${id}-${angle}`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="-48"
            x2="0"
            y2="48"
          >
            <stop offset="0" stopColor={`var(--color-spectral-${from})`} stopOpacity="0" />
            <stop offset="0.3" stopColor={`var(--color-spectral-${from})`} stopOpacity="0.85" />
            <stop offset="0.5" stopColor="#fff" />
            <stop offset="0.7" stopColor={`var(--color-spectral-${to})`} stopOpacity="0.85" />
            <stop offset="1" stopColor={`var(--color-spectral-${to})`} stopOpacity="0" />
          </linearGradient>
        ))}
        <radialGradient id={`core-${id}`}>
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {RAYS.map(({ angle }) => (
        <path
          key={angle}
          d="M0 -48L1.3 0L0 48L-1.3 0Z"
          fill={`url(#ray-${id}-${angle})`}
          transform={`rotate(${angle})`}
        />
      ))}
      <circle r="9" fill={`url(#core-${id})`} />
    </svg>
  );
}
