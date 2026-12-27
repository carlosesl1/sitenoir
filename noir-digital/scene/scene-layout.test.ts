import { describe, expect, it } from "vitest";

import {
  principleSceneLayouts,
  resolveHeroSceneLayout,
  resolveViewportFamily,
  type SceneLayout,
  sceneLayouts,
} from "@/scene/scene-layout";

describe("resolveViewportFamily", () => {
  it.each([
    [320, "mobile"],
    [767, "mobile"],
    [768, "tablet"],
    [1023, "tablet"],
    [1024, "tablet"],
    [1279, "tablet"],
    [1280, "desktop"],
    [1920, "desktop"],
  ] as const)("maps %spx to %s", (width, family) => {
    expect(resolveViewportFamily(width)).toBe(family);
  });
});

describe("sceneLayouts", () => {
  it("locks source-informed transforms for every viewport family", () => {
    expect(sceneLayouts.mobile.hero).toEqual({
      position: [-0.1, 0, 2],
      rotation: [0, 4, 0],
      scale: 8.1,
    });
    expect(sceneLayouts.tablet.hero).toEqual({
      position: [-0.1, 1.65, 2],
      rotation: [0, 4, 0],
      scale: 15.1,
    });
    expect(sceneLayouts.desktop.hero).toEqual({
      position: [-0.1, 1.9, 2],
      rotation: [0, 4, 0],
      scale: 20.7,
    });
    expect(sceneLayouts.mobile.pointer).toEqual({
      position: [3.25, -1, -3],
      rotation: [0, 0, 0],
      scale: 0.032,
    });
    expect(sceneLayouts.tablet.pointer).toEqual({
      position: [8, -2.2, -3],
      rotation: [0, 0, 0],
      scale: 0.069,
    });
    expect(sceneLayouts.desktop.pointer).toEqual({
      position: [9.2, -2.2, -3],
      rotation: [0, 0, 0],
      scale: 0.078,
    });
    expect(sceneLayouts.mobile.contact).toEqual({
      position: [0, 0, 0],
      rotation: [0, 0, 0],
      scale: 10,
    });
    expect(sceneLayouts.tablet.contact).toEqual({
      position: [0, -1, 0],
      rotation: [0, 0, 0],
      scale: 17,
    });
    expect(sceneLayouts.desktop.contact).toEqual({
      position: [0, -0.1, 0],
      rotation: [0, 0, 0],
      scale: 19,
    });
  });

  it.each([
    "mobile",
    "tablet",
    "desktop",
  ] as const)("defines twelve unique stickers for %s", (family) => {
    const stickers = sceneLayouts[family].stickers;
    expect(stickers).toHaveLength(12);
    expect(new Set(stickers.map((sticker) => sticker.id)).size).toBe(12);
    expect(new Set(stickers.map((sticker) => sticker.atlasTile)).size).toBe(12);
    expect(new Set(stickers.map((sticker) => sticker.position.join(","))).size).toBe(12);
    expect(new Set(stickers.map((sticker) => sticker.rotation.join(","))).size).toBe(12);
    expect(new Set(stickers.map((sticker) => sticker.scale)).size).toBe(12);
  });
});

describe("resolveHeroSceneLayout", () => {
  const compositionOf = ({ hero, pointer }: SceneLayout) => ({ hero, pointer });

  it.each([
    [1536, 730],
    [1920, 945],
    [1366, 641],
    [1280, 551],
    [2048, 686],
    [2560, 1080],
  ])("draws a %sx%s screen with the same composition, whatever its height", (width, height) => {
    expect(resolveHeroSceneLayout(width, height)).toEqual(compositionOf(sceneLayouts.desktop));
  });

  it.each([
    [844, 390],
    [932, 430],
    [1093, 526],
  ])("gives a low and wide %sx%s screen the desktop's composition", (width, height) => {
    expect(resolveHeroSceneLayout(width, height)).toEqual(compositionOf(sceneLayouts.desktop));
  });

  it("keeps tablets on their side and phones on their own composition", () => {
    expect(resolveHeroSceneLayout(1024, 768)).toEqual(compositionOf(sceneLayouts.tablet));
    expect(resolveHeroSceneLayout(390, 664)).toEqual(compositionOf(sceneLayouts.mobile));
    expect(resolveHeroSceneLayout(390, 844)).toEqual(compositionOf(sceneLayouts.mobile));
  });

  /** Measured on the drawn page: the glass word and half of the arrow, for each unit of scale, over the height. */
  const LETTERS_WIDTH = 0.0463;
  const ARROW_HALF_WIDTH = 0.662;
  /** The camera sees this many units from the top to the bottom of the screen at the arrow's depth. */
  const VISIBLE_UNITS = 2 * (24 + 3) * Math.tan((19 * Math.PI) / 180);

  it.each([
    [768, 1024],
    [820, 1180],
    [1024, 1366],
    [344, 882],
    [1080, 1920],
    [1440, 2560],
  ])("keeps the letters and the arrow inside an upright %sx%s screen", (width, height) => {
    const { hero, pointer } = resolveHeroSceneLayout(width, height);
    const arrowTip =
      width / 2 + (pointer.position[0] / VISIBLE_UNITS + pointer.scale * ARROW_HALF_WIDTH) * height;

    expect(hero.scale * LETTERS_WIDTH * height).toBeLessThanOrEqual(width * 0.84 + 0.01);
    expect(arrowTip).toBeLessThan(width * 0.96);
  });
});

describe("principleSceneLayouts", () => {
  it("defines all four deterministic scene states", () => {
    expect(principleSceneLayouts).toEqual({
      positioning: { stickerVisibility: 0 },
      design: { stickerVisibility: 0 },
      principles: { stickerVisibility: 0.9 },
      technology: { stickerVisibility: 0.35 },
    });
  });
});
