import { type Camera, type Material, type Object3D, WebGLRenderTarget } from "three";

/** `sync` when the page may still stop for a program: the browser cannot tell when they are ready, or they took too long. */
export type SceneCompileMode = "async" | "sync";

/** `buffer` is a picture other passes still work on, as in the hero. `screen` is what the visitor sees. */
export type SceneCompileSurface = "buffer" | "screen";

export const SCENE_COMPILE_TIMEOUT_MS = 6_000;
const PROGRAM_CHECK_INTERVAL_MS = 10;

interface ParallelShaderContext {
  readonly getExtension: (name: string) => unknown;
}

/** What three keeps about a material it has prepared. */
interface PreparedMaterial {
  readonly currentProgram?: { readonly isReady: () => boolean };
}

export interface SceneProgramCompiler {
  readonly compile: (scene: Object3D, camera: Camera) => Iterable<Material>;
  readonly getContext?: (() => ParallelShaderContext) | undefined;
  readonly getRenderTarget: () => WebGLRenderTarget | null;
  readonly properties: { readonly get: (material: Material) => unknown };
  readonly setRenderTarget: (target: WebGLRenderTarget | null) => void;
}

function supportsParallelShaderCompilation(renderer: SceneProgramCompiler): boolean {
  if (typeof renderer.getContext !== "function") return true;

  try {
    return renderer.getContext().getExtension("KHR_parallel_shader_compile") !== null;
  } catch {
    return false;
  }
}

/**
 * Three builds each program for the surface it is about to draw on: a buffer keeps linear light and the screen converts
 * it. Built for the wrong one, the program is built again by the first frame that needs it, and the page stops for it.
 */
function compileFor(
  surface: SceneCompileSurface,
  renderer: SceneProgramCompiler,
  scene: Object3D,
  camera: Camera,
): Material[] {
  const previousTarget = renderer.getRenderTarget();
  const target = surface === "buffer" ? new WebGLRenderTarget(1, 1) : null;
  renderer.setRenderTarget(target);
  try {
    return [...renderer.compile(scene, camera)];
  } finally {
    renderer.setRenderTarget(previousTarget);
    target?.dispose();
  }
}

/**
 * Three has a wait of its own, `compileAsync`, but it never ends when a material is thrown away meanwhile, as React does
 * when it mounts twice in development. A material without a program is no longer waited for.
 */
async function waitForPrograms(
  renderer: SceneProgramCompiler,
  materials: readonly Material[],
): Promise<boolean> {
  const isPending = (material: Material) =>
    (renderer.properties.get(material) as PreparedMaterial).currentProgram?.isReady() === false;
  const deadline = Date.now() + SCENE_COMPILE_TIMEOUT_MS;

  while (materials.some(isPending)) {
    if (Date.now() >= deadline) return false;
    await new Promise((resolve) => setTimeout(resolve, PROGRAM_CHECK_INTERVAL_MS));
  }
  return true;
}

export async function compileScenePrograms(
  renderer: SceneProgramCompiler,
  scene: Object3D,
  camera: Camera,
  surface: SceneCompileSurface,
): Promise<SceneCompileMode> {
  const materials = compileFor(surface, renderer, scene, camera);
  if (!supportsParallelShaderCompilation(renderer)) return "sync";
  return (await waitForPrograms(renderer, materials)) ? "async" : "sync";
}
