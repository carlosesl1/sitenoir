import { type Camera, type Object3D, WebGLRenderTarget } from "three";

export type SceneCompileMode = "async" | "sync";

/** `buffer` is a picture other passes still work on, as in the hero. `screen` is what the visitor sees. */
export type SceneCompileSurface = "buffer" | "screen";

export const SCENE_COMPILE_ASYNC_TIMEOUT_MS = 6_000;

interface ParallelShaderContext {
  readonly getExtension: (name: string) => unknown;
}

export interface SceneProgramCompiler {
  readonly compile: (scene: Object3D, camera: Camera) => void;
  readonly compileAsync?: ((scene: Object3D, camera: Camera) => Promise<unknown>) | undefined;
  readonly getContext?: (() => ParallelShaderContext) | undefined;
  readonly getRenderTarget: () => WebGLRenderTarget | null;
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
function compileFor<Result>(
  surface: SceneCompileSurface,
  renderer: SceneProgramCompiler,
  compile: () => Result,
): Result {
  const previousTarget = renderer.getRenderTarget();
  const target = surface === "buffer" ? new WebGLRenderTarget(1, 1) : null;
  renderer.setRenderTarget(target);
  try {
    return compile();
  } finally {
    renderer.setRenderTarget(previousTarget);
    target?.dispose();
  }
}

async function compileWithTimeout(
  renderer: SceneProgramCompiler,
  scene: Object3D,
  camera: Camera,
  surface: SceneCompileSurface,
): Promise<void> {
  const compileAsync = renderer.compileAsync;
  if (!compileAsync) return;

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      compileFor(surface, renderer, () => compileAsync.call(renderer, scene, camera)),
      new Promise<never>((_resolve, reject) => {
        timeoutId = setTimeout(
          () => reject(new Error("Parallel scene compilation timed out")),
          SCENE_COMPILE_ASYNC_TIMEOUT_MS,
        );
      }),
    ]);
  } finally {
    if (timeoutId !== undefined) clearTimeout(timeoutId);
  }
}

export async function compileScenePrograms(
  renderer: SceneProgramCompiler,
  scene: Object3D,
  camera: Camera,
  surface: SceneCompileSurface,
): Promise<SceneCompileMode> {
  const compileNow = () => compileFor(surface, renderer, () => renderer.compile(scene, camera));

  if (typeof renderer.compileAsync === "function" && supportsParallelShaderCompilation(renderer)) {
    try {
      await compileWithTimeout(renderer, scene, camera, surface);
      return "async";
    } catch {
      compileNow();
      return "sync";
    }
  }

  compileNow();
  return "sync";
}
