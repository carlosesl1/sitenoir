export const HERO_MODEL_SOURCE = "/assets/v1/model/noir-adjusted-07c3b94bfc94.glb";
export const POINTER_MODEL_SOURCE = "/assets/v1/model/cursor-a69d5b3f772e.glb";

export const CRITICAL_HERO_MODEL_SOURCES = [HERO_MODEL_SOURCE, POINTER_MODEL_SOURCE] as const;

interface CriticalHeroPreloadOptions {
  readonly as: "fetch";
  readonly crossOrigin: "anonymous";
  /** The title is read before the scene is drawn, so its font goes first. */
  readonly fetchPriority: "low";
  readonly type: "model/gltf-binary";
}

type PreloadResource = (source: string, options: CriticalHeroPreloadOptions) => void;

const CRITICAL_HERO_PRELOAD_OPTIONS: CriticalHeroPreloadOptions = {
  as: "fetch",
  crossOrigin: "anonymous",
  fetchPriority: "low",
  type: "model/gltf-binary",
};

export function preloadCriticalHeroModels(preloadResource: PreloadResource): void {
  for (const source of CRITICAL_HERO_MODEL_SOURCES) {
    preloadResource(source, CRITICAL_HERO_PRELOAD_OPTIONS);
  }
}
