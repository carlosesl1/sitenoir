import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SCENE_OPENING_DURATION_MS, SceneOpening } from "@/components/hero/SceneOpening";
import { resetSceneReadiness, signalSceneSettled } from "@/scene/scene-readiness";

const motionPreference = vi.hoisted(() => ({ reduced: false }));

vi.mock("motion/react", () => ({ useReducedMotion: () => motionPreference.reduced }));

const root = document.documentElement;

/** The symbol draws itself, then the mask over the scene gets ready. */
async function finishDrawing(): Promise<void> {
  await act(async () => vi.advanceTimersByTimeAsync(0));
  await act(async () => vi.advanceTimersByTimeAsync(0));
}

function readPhase(container: HTMLElement): string | undefined {
  return container.querySelector<HTMLElement>("[data-scene-opening]")?.dataset["sceneOpening"];
}

describe("SceneOpening", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("requestIdleCallback", undefined);
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    resetSceneReadiness();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    motionPreference.reduced = false;
    Reflect.deleteProperty(Element.prototype, "getAnimations");
    for (const flag of ["entryReady", "entrySymbolComplete", "routeTransition", "sceneOpen"]) {
      delete root.dataset[flag];
    }
    delete window.__NOIR_READY__;
    delete window.__NOIR_SCENE_STATUS__;
  });

  it("frees the page at once and starts the scene when the symbol has drawn itself", async () => {
    let endDrawing: () => void = () => undefined;
    const drawing = new Promise<void>((resolve) => {
      endDrawing = resolve;
    });
    Object.defineProperty(Element.prototype, "getAnimations", {
      configurable: true,
      value: () => [
        { effect: { getComputedTiming: () => ({ iterations: 1 }) }, finished: drawing },
        {
          effect: { getComputedTiming: () => ({ iterations: Number.POSITIVE_INFINITY }) },
          finished: new Promise(() => undefined),
        },
      ],
    });

    const view = render(<SceneOpening />);
    await finishDrawing();

    expect(root.dataset["entryReady"]).toBe("true");
    expect(root.dataset["entrySymbolComplete"]).toBeUndefined();
    expect(view.container.querySelector("canvas")).toBeNull();

    endDrawing();
    await finishDrawing();

    expect(root.dataset["entrySymbolComplete"]).toBe("true");
    expect(view.container.querySelector("canvas")).not.toBeNull();
    expect(readPhase(view.container)).toBe("waiting");
  });

  it("opens the scene from the symbol and then leaves the page", async () => {
    const view = render(<SceneOpening />);
    await finishDrawing();

    act(() => signalSceneSettled("ready"));
    expect(readPhase(view.container)).toBe("opening");
    expect(root.dataset["sceneOpen"]).toBeUndefined();

    act(() => vi.advanceTimersByTime(SCENE_OPENING_DURATION_MS));
    expect(view.container).toBeEmptyDOMElement();
    expect(root.dataset["sceneOpen"]).toBe("true");
  });

  it("keeps the symbol in its place when there is no scene to open", async () => {
    const view = render(<SceneOpening />);
    await finishDrawing();

    act(() => signalSceneSettled("failed"));

    expect(readPhase(view.container)).toBe("still");
    expect(view.container.querySelector("canvas")).toBeNull();
    expect(view.container.querySelectorAll("svg")).toHaveLength(2);
    expect(root.dataset["sceneOpen"]).toBeUndefined();
  });

  it("stays out of the way of a change of page", async () => {
    root.dataset["routeTransition"] = "true";

    const view = render(<SceneOpening />);
    await finishDrawing();

    expect(view.container).toBeEmptyDOMElement();
    expect(root.dataset["entrySymbolComplete"]).toBe("true");
    expect(root.dataset["sceneOpen"]).toBe("true");
  });

  it("skips the dotted opening when the visitor prefers less motion", async () => {
    motionPreference.reduced = true;
    const view = render(<SceneOpening />);
    await finishDrawing();

    act(() => signalSceneSettled("ready"));

    expect(view.container).toBeEmptyDOMElement();
    expect(root.dataset["sceneOpen"]).toBe("true");
  });
});
