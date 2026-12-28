import { cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LazySiteCanvas } from "@/scene/LazySiteCanvas";

const siteCanvasModuleProbe = vi.hoisted(() => ({ loaded: vi.fn() }));

vi.mock("@/scene/SiteCanvas", () => {
  siteCanvasModuleProbe.loaded();
  return {
    SiteCanvas: ({ heroGlassVariant }: { heroGlassVariant: string }) => (
      <div data-testid="mock-site-canvas" data-hero-glass-variant={heroGlassVariant} />
    ),
  };
});

describe("LazySiteCanvas", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.history.replaceState({}, "", "/");
    delete document.documentElement.dataset["sceneReady"];
    delete document.documentElement.dataset["entrySymbolComplete"];
    delete window.__NOIR_READY__;
    delete window.__NOIR_SCENE_STATUS__;
  });

  it("starts loading the critical scene module during render", async () => {
    renderToString(<LazySiteCanvas preloadDuringEntry />);

    await vi.waitFor(() => expect(siteCanvasModuleProbe.loaded).toHaveBeenCalledTimes(1));
  });

  it("settles the opening safely when WebGL is unavailable", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    document.documentElement.dataset["entrySymbolComplete"] = "true";

    const view = render(<LazySiteCanvas preloadDuringEntry />);

    await vi.waitFor(() => expect(document.documentElement.dataset["effects"]).toBe("failed"));
    expect(view.container.querySelector('[data-site-canvas="true"]')).not.toBeInTheDocument();
    expect(window.__NOIR_READY__).toBe(true);
    expect(window.__NOIR_SCENE_STATUS__).toBe("failed");
    expect(document.documentElement.dataset["sceneReady"]).toBe("true");
  });

  it("marks an explicitly disabled scene as settled", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    window.history.replaceState({}, "", "/?effects=off");

    render(<LazySiteCanvas />);

    expect(window.__NOIR_READY__).toBe(true);
    expect(window.__NOIR_SCENE_STATUS__).toBe("disabled");
  });

  it("waits for the entry symbol before touching WebGL or mounting the scene", async () => {
    const getContext = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      getExtension: vi.fn(),
    } as unknown as WebGLRenderingContext);

    const view = render(<LazySiteCanvas preloadDuringEntry />);
    expect(getContext).not.toHaveBeenCalled();
    expect(view.queryByTestId("mock-site-canvas")).not.toBeInTheDocument();

    document.documentElement.dataset["entrySymbolComplete"] = "true";
    await vi.waitFor(() => expect(view.getByTestId("mock-site-canvas")).toBeInTheDocument());
  });

  it("passes the clean Canvas UI variant to the deferred scene by default", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      getExtension: vi.fn(),
    } as unknown as WebGLRenderingContext);
    document.documentElement.dataset["entrySymbolComplete"] = "true";

    const view = render(<LazySiteCanvas preloadDuringEntry />);

    await vi.waitFor(() =>
      expect(view.getByTestId("mock-site-canvas")).toHaveAttribute(
        "data-hero-glass-variant",
        "canvas-ui",
      ),
    );
  });
});
