import { PerspectiveCamera, Scene, WebGLRenderTarget } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  compileScenePrograms,
  SCENE_COMPILE_ASYNC_TIMEOUT_MS,
  type SceneProgramCompiler,
} from "@/scene/scene-program-compile";

/** Keeps the surface each compilation ran on, which is what decides the programs three builds. */
function createRenderer(overrides: Partial<SceneProgramCompiler> = {}) {
  const initialTarget = new WebGLRenderTarget(4, 4);
  const compiledOn: (WebGLRenderTarget | null)[] = [];
  let target: WebGLRenderTarget | null = initialTarget;
  const compile = vi.fn(() => {
    compiledOn.push(target);
  });
  const renderer: SceneProgramCompiler = {
    compile,
    getRenderTarget: () => target,
    setRenderTarget: (nextTarget) => {
      target = nextTarget;
    },
    ...overrides,
  };
  return { compile, compiledOn, initialTarget, readTarget: () => target, renderer };
}

describe("scene program compilation", () => {
  const scene = new Scene();
  const camera = new PerspectiveCamera();

  afterEach(() => {
    vi.useRealTimers();
  });

  it("uses parallel shader compilation when the renderer supports it", async () => {
    const compileAsync = vi.fn().mockResolvedValue(undefined);
    const { compile, renderer } = createRenderer({ compileAsync });

    await expect(compileScenePrograms(renderer, scene, camera, "buffer")).resolves.toBe("async");
    expect(compileAsync).toHaveBeenCalledWith(scene, camera);
    expect(compile).not.toHaveBeenCalled();
  });

  it("falls back to synchronous compilation when compileAsync is unavailable", async () => {
    const { compile, renderer } = createRenderer();

    await expect(compileScenePrograms(renderer, scene, camera, "buffer")).resolves.toBe("sync");
    expect(compile).toHaveBeenCalledWith(scene, camera);
  });

  it("avoids compileAsync when parallel shader compilation is unsupported", async () => {
    const compileAsync = vi.fn().mockResolvedValue(undefined);
    const getExtension = vi.fn().mockReturnValue(null);
    const { compile, renderer } = createRenderer({
      compileAsync,
      getContext: () => ({ getExtension }),
    });

    await expect(compileScenePrograms(renderer, scene, camera, "buffer")).resolves.toBe("sync");
    expect(getExtension).toHaveBeenCalledWith("KHR_parallel_shader_compile");
    expect(compileAsync).not.toHaveBeenCalled();
    expect(compile).toHaveBeenCalledWith(scene, camera);
  });

  it("falls back to synchronous compilation when compileAsync rejects", async () => {
    const compileAsync = vi.fn().mockRejectedValue(new Error("parallel compile unavailable"));
    const { compile, renderer } = createRenderer({ compileAsync });

    await expect(compileScenePrograms(renderer, scene, camera, "buffer")).resolves.toBe("sync");
    expect(compile).toHaveBeenCalledWith(scene, camera);
  });

  it("falls back when parallel compilation does not settle", async () => {
    vi.useFakeTimers();
    const compileAsync = vi.fn(() => new Promise(() => undefined));
    const { compile, renderer } = createRenderer({ compileAsync });
    const result = compileScenePrograms(renderer, scene, camera, "buffer");

    await vi.advanceTimersByTimeAsync(SCENE_COMPILE_ASYNC_TIMEOUT_MS);

    await expect(result).resolves.toBe("sync");
    expect(compile).toHaveBeenCalledWith(scene, camera);
  });

  it("builds the programs for the surface the scene will be drawn on", async () => {
    const { compiledOn, initialTarget, readTarget, renderer } = createRenderer();

    await compileScenePrograms(renderer, scene, camera, "buffer");
    await compileScenePrograms(renderer, scene, camera, "screen");

    expect(compiledOn[0]).toBeInstanceOf(WebGLRenderTarget);
    expect(compiledOn[0]).not.toBe(initialTarget);
    expect(compiledOn[1]).toBeNull();
    expect(readTarget()).toBe(initialTarget);
  });

  it("hands the renderer back its surface while the programs are still being built", async () => {
    let finish: () => void = () => undefined;
    const surfaces: (WebGLRenderTarget | null)[] = [];
    const { initialTarget, readTarget, renderer } = createRenderer({
      compileAsync: () => {
        surfaces.push(readTarget());
        return new Promise<void>((resolve) => {
          finish = resolve;
        });
      },
    });

    const result = compileScenePrograms(renderer, scene, camera, "screen");
    expect(surfaces).toEqual([null]);
    expect(readTarget()).toBe(initialTarget);

    finish();
    await expect(result).resolves.toBe("async");
  });
});
