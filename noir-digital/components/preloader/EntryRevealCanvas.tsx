"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { easeEntryReveal } from "@/components/preloader/entry-reveal-mask";

const DOT_CELL_SIZE = 16;
const CENTER = [0.5, 0.5] as const;
const ENTRY_REVEAL_WARMUP_TIMEOUT_MS = 1_000;

const VERTEX_SHADER = `
  attribute vec2 aPosition;

  void main() {
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  #extension GL_OES_standard_derivatives : enable
  precision highp float;

  uniform vec2 uResolution;
  uniform float uPixelSize;
  uniform float uFeather;
  uniform float uAspect;
  uniform float uHoleRadius;
  uniform vec2 uOrigin;
  uniform float uProgress;
  uniform vec3 uOverlayColor;

  float radialMaskAlpha(vec2 uv) {
    vec2 point = (uv - uOrigin) * 2.0;
    if (uAspect > 1.0) {
      point.x *= uAspect;
    } else {
      point.y /= max(uAspect, 0.0001);
    }

    float distanceFromCenter = length(point);
    float edge = max(uFeather, uHoleRadius * 0.12);
    float alphaOutsideHole = smoothstep(
      uHoleRadius,
      uHoleRadius + edge,
      distanceFromCenter
    );
    float closingFill = smoothstep(0.92, 1.0, uProgress);
    return mix(alphaOutsideHole, 1.0, closingFill);
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution;
    vec2 normalizedPixelSize = vec2(uPixelSize) / uResolution;
    vec2 cellId = floor(uv / normalizedPixelSize);
    vec2 cellCenter = (cellId + vec2(0.5)) * normalizedPixelSize;
    float cellAlpha = clamp(radialMaskAlpha(cellCenter), 0.0, 1.0);

    vec2 cellUv = fract(uv / normalizedPixelSize);
    float radius = 0.8 * cellAlpha;
    float distanceFromDot = distance(cellUv, vec2(0.5));
    float antialiasWidth = fwidth(distanceFromDot) * 1.5;
    float dotMask = 1.0 - smoothstep(
      radius - antialiasWidth,
      radius,
      distanceFromDot
    );

    gl_FragColor = vec4(uOverlayColor * dotMask, dotMask);
  }
`;

/** Where the hole opens, as fractions of the width and the height, from the top left corner. */
export type RevealOrigin = readonly [x: number, y: number];

type EntryRevealCanvasProps = {
  active: boolean;
  className: string | undefined;
  deferInitialization?: boolean;
  direction?: TransitionDirection;
  durationMs: number;
  onReady?: () => void;
  /** The middle of the screen when left out. */
  origin?: RevealOrigin;
  skipInitialization?: boolean;
};

export type TransitionDirection = "cover" | "reveal";

/** How far the hole has to grow to clear the corner farthest from where it opens. */
export function resolveMaximumRadius(aspect: number, [x, y]: RevealOrigin): number {
  const reachX = Math.max(x, 1 - x) * 2;
  const reachY = Math.max(y, 1 - y) * 2;
  return aspect > 1 ? Math.hypot(reachX * aspect, reachY) : Math.hypot(reachX, reachY / aspect);
}

export function resolveTransitionMaskProgress(
  direction: TransitionDirection,
  easedProgress: number,
): number {
  return direction === "cover" ? easedProgress : 1 - easedProgress;
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;

  gl.deleteShader(shader);
  return null;
}

function createProgram(gl: WebGLRenderingContext) {
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  if (!vertexShader || !fragmentShader) {
    if (vertexShader) gl.deleteShader(vertexShader);
    if (fragmentShader) gl.deleteShader(fragmentShader);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);

  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program;

  gl.deleteProgram(program);
  return null;
}

function resolveOverlayColor() {
  const cssColor = getComputedStyle(document.body).backgroundColor;
  const channels = cssColor
    .match(/[\d.]+/g)
    ?.slice(0, 3)
    .map(Number);
  if (!channels || channels.length < 3) return [3 / 255, 3 / 255, 3 / 255] as const;
  const [red = 3, green = 3, blue = 3] = channels;
  return [red / 255, green / 255, blue / 255] as const;
}

export function EntryRevealCanvas({
  active,
  className,
  deferInitialization = false,
  direction = "reveal",
  durationMs,
  onReady,
  origin,
  skipInitialization = false,
}: EntryRevealCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [runtimeReady, setRuntimeReady] = useState(false);
  const runtimeRef = useRef<{
    animationFrame: number;
    drawFrame: (maskProgress: number) => void;
    setOrigin: (origin: RevealOrigin) => void;
    updateOverlayColor: () => void;
  } | null>(null);

  useLayoutEffect(() => {
    let cancelled = false;
    let idleCallback: number | null = null;
    let timeout: number | null = null;
    let disposeRuntime = () => undefined;

    const markReady = () => {
      if (cancelled) return;
      setRuntimeReady(true);
      onReady?.();
    };

    const initialize = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) {
        markReady();
        return;
      }

      const gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        powerPreference: "high-performance",
        premultipliedAlpha: true,
        preserveDrawingBuffer: false,
        stencil: false,
      });
      if (!gl?.getExtension("OES_standard_derivatives")) {
        markReady();
        return;
      }

      const program = createProgram(gl);
      const positionBuffer = gl.createBuffer();
      if (!program || !positionBuffer) {
        if (program) gl.deleteProgram(program);
        if (positionBuffer) gl.deleteBuffer(positionBuffer);
        markReady();
        return;
      }

      const positionLocation = gl.getAttribLocation(program, "aPosition");
      const resolutionLocation = gl.getUniformLocation(program, "uResolution");
      const pixelSizeLocation = gl.getUniformLocation(program, "uPixelSize");
      const featherLocation = gl.getUniformLocation(program, "uFeather");
      const aspectLocation = gl.getUniformLocation(program, "uAspect");
      const holeRadiusLocation = gl.getUniformLocation(program, "uHoleRadius");
      const originLocation = gl.getUniformLocation(program, "uOrigin");
      const progressLocation = gl.getUniformLocation(program, "uProgress");
      const overlayColorLocation = gl.getUniformLocation(program, "uOverlayColor");

      if (
        positionLocation < 0 ||
        !resolutionLocation ||
        !pixelSizeLocation ||
        !featherLocation ||
        !aspectLocation ||
        !holeRadiusLocation ||
        !originLocation ||
        !progressLocation ||
        !overlayColorLocation
      ) {
        gl.deleteBuffer(positionBuffer);
        gl.deleteProgram(program);
        markReady();
        return;
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl["useProgram"](program);
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);

      const updateOverlayColor = () => {
        const overlayColor = resolveOverlayColor();
        gl.uniform3f(overlayColorLocation, overlayColor[0], overlayColor[1], overlayColor[2]);
      };
      gl.uniform1f(featherLocation, 0.8);
      updateOverlayColor();

      let width = 1;
      let height = 1;
      let pixelRatio = 1;
      let maximumRadius = Math.SQRT2;
      let currentMaskProgress = 1;
      let currentOrigin: RevealOrigin = CENTER;

      const setOrigin = (nextOrigin: RevealOrigin) => {
        currentOrigin = nextOrigin;
        maximumRadius = resolveMaximumRadius(width / height, currentOrigin);
        gl.uniform2f(originLocation, currentOrigin[0], 1 - currentOrigin[1]);
      };

      const resizeCanvas = () => {
        width = Math.max(1, window.innerWidth);
        height = Math.max(1, window.innerHeight);
        pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        const aspect = width / height;
        setOrigin(currentOrigin);

        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
        gl.uniform1f(pixelSizeLocation, DOT_CELL_SIZE * pixelRatio);
        gl.uniform1f(aspectLocation, aspect);
      };

      const drawFrame = (maskProgress: number) => {
        currentMaskProgress = maskProgress;
        const holeRadius = maximumRadius * (1 - maskProgress);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(holeRadiusLocation, holeRadius);
        gl.uniform1f(progressLocation, maskProgress);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      const handleResize = () => {
        resizeCanvas();
        drawFrame(currentMaskProgress);
      };

      resizeCanvas();
      runtimeRef.current = { animationFrame: 0, drawFrame, setOrigin, updateOverlayColor };
      window.addEventListener("resize", handleResize);
      if (deferInitialization) drawFrame(1);
      markReady();

      disposeRuntime = () => {
        window.removeEventListener("resize", handleResize);
        const runtime = runtimeRef.current;
        if (runtime) window.cancelAnimationFrame(runtime.animationFrame);
        runtimeRef.current = null;
        gl.deleteBuffer(positionBuffer);
        gl.deleteProgram(program);
      };
    };

    if (skipInitialization) {
      markReady();
    } else if (deferInitialization && typeof window.requestIdleCallback === "function") {
      idleCallback = window.requestIdleCallback(initialize, {
        timeout: ENTRY_REVEAL_WARMUP_TIMEOUT_MS,
      });
    } else if (deferInitialization) {
      timeout = window.setTimeout(initialize, 0);
    } else {
      initialize();
    }

    return () => {
      cancelled = true;
      if (idleCallback !== null) window.cancelIdleCallback(idleCallback);
      if (timeout !== null) window.clearTimeout(timeout);
      disposeRuntime();
    };
  }, [deferInitialization, onReady, skipInitialization]);

  useLayoutEffect(() => {
    if (!runtimeReady) return;
    const runtime = runtimeRef.current;
    if (!runtime) return;

    window.cancelAnimationFrame(runtime.animationFrame);
    runtime.animationFrame = 0;
    runtime.updateOverlayColor();
    runtime.setOrigin(origin ?? CENTER);
    runtime.drawFrame(resolveTransitionMaskProgress(direction, 0));
    if (!active) return;

    let startTime: number | null = null;
    const animate = (time: number) => {
      startTime ??= time;
      const linearProgress = Math.min(1, (time - startTime) / durationMs);
      runtime.drawFrame(resolveTransitionMaskProgress(direction, easeEntryReveal(linearProgress)));

      if (linearProgress < 1) runtime.animationFrame = window.requestAnimationFrame(animate);
    };

    runtime.animationFrame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(runtime.animationFrame);
  }, [active, direction, durationMs, origin, runtimeReady]);

  return <canvas ref={canvasRef} className={className} />;
}
