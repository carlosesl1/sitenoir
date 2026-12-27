import { MeshBasicMaterial, PerspectiveCamera, Scene, WebGLRenderTarget } from "three";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  compileScenePrograms,
  SCENE_COMPILE_TIMEOUT_MS,
  type SceneProgramCompiler,
} from "@/scene/scene-program-compile";

/** One material, and the surface each compilation ran on, which is what decides the programs three builds. */
function createRenderer(overrides: Partial<SceneProgramCompiler> = {}) {
  const initialTarget = new WebGLRenderTarget(4, 4);
  const compiledOn: (WebGLRenderTarget | null)[] = [];
  const program = { ready: true };
  const properties: { currentProgram?: { isReady: () => boolean } } = {
    currentProgram: { isReady: () => program.ready },
  };
  let target: WebGLRenderTarget | null = initialTarget;
  const renderer: SceneProgramCompiler = {
    compile: () => {
      compiledOn.push(target);
      return new Set([new MeshBasicMaterial()]);
    },
    getRenderTarget: () => target,
    properties: { get: () => properties },
    setRenderTarget: (nextTarget) => {
      target = nextTarget;
    },
    ...overrides,
  };
  return { compiledOn, initialTarget, program, properties, readTarget: () => target, renderer };
}

describe("scene program compilation", () => {
  const scene = new Scene();
  const camera = new PerspectiveCamera();

  afterEach(() => {
    vi.useRealTimers();
  });

  it("waits until every program is ready", async () => {
    vi.useFakeTimers();
    const { program, renderer } = createRenderer();
    program.ready = false;
    const settled = vi.fn();
    void compileScenePrograms(renderer, scene, camera, "buffer").then(settled);

    await vi.advanceTimersByTimeAsync(500);
    expect(settled).not.toHaveBeenCalled();

    program.ready = true;
    await vi.advanceTimersByTimeAsync(20);
    expect(settled).toHaveBeenCalledWith("async");
  });

  it("stops waiting for a material that was thrown away", async () => {
    vi.useFakeTimers();
    const { program, properties, renderer } = createRenderer();
    program.ready = false;
    const settled = vi.fn();
    void compileScenePrograms(renderer, scene, camera, "buffer").then(settled);

    delete properties.currentProgram;
    await vi.advanceTimersByTimeAsync(20);

    expect(settled).toHaveBeenCalledWith("async");
  });

  it("goes on when the programs take too long", async () => {
    vi.useFakeTimers();
    const { program, renderer } = createRenderer();
    program.ready = false;
    const result = compileScenePrograms(renderer, scene, camera, "buffer");

    await vi.advanceTimersByTimeAsync(SCENE_COMPILE_TIMEOUT_MS + 20);

    await expect(result).resolves.toBe("sync");
  });

  it("does not wait where the browser cannot tell when a program is ready", async () => {
    const getExtension = vi.fn().mockReturnValue(null);
    const { compiledOn, program, renderer } = createRenderer({
      getContext: () => ({ getExtension }),
    });
    program.ready = false;

    await expect(compileScenePrograms(renderer, scene, camera, "buffer")).resolves.toBe("sync");
    expect(getExtension).toHaveBeenCalledWith("KHR_parallel_shader_compile");
    expect(compiledOn).toHaveLength(1);
  });

  it("reports a scene that cannot be compiled", async () => {
    const { initialTarget, readTarget, renderer } = createRenderer({
      compile: () => {
        throw new Error("lost context");
      },
    });

    await expect(compileScenePrograms(renderer, scene, camera, "buffer")).rejects.toThrow(
      "lost context",
    );
    expect(readTarget()).toBe(initialTarget);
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
    const { compiledOn, initialTarget, program, readTarget, renderer } = createRenderer();
    program.ready = false;

    const result = compileScenePrograms(renderer, scene, camera, "screen");
    expect(compiledOn).toEqual([null]);
    expect(readTarget()).toBe(initialTarget);

    program.ready = true;
    await expect(result).resolves.toBe("async");
  });
});
