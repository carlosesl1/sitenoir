"use client";

import { use } from "react";
import type { WebGLRenderer, WebGLRenderTarget } from "three";

import { prepareHeroCanvasUiEnvironment } from "@/scene/hero-canvas-ui-environment";

const environments = new WeakMap<WebGLRenderer, Promise<WebGLRenderTarget>>();

/**
 * The map every piece of glass reflects. Each renderer draws it once and keeps it to the end. Suspends until it is there,
 * so ask for it before any work that would be thrown away.
 */
export function useSharedOpticalEnvironment(renderer: WebGLRenderer): WebGLRenderTarget {
  let environment = environments.get(renderer);
  if (!environment) {
    environment = prepareHeroCanvasUiEnvironment(renderer);
    environments.set(renderer, environment);
  }
  return use(environment);
}
