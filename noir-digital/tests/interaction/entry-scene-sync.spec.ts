import { expect, test } from "@playwright/test";

test("reads at once and opens the scene behind the words", async ({ page }) => {
  await page.goto("/?effects=full", { waitUntil: "domcontentloaded" });

  const root = page.locator("html");
  const opening = page.locator("[data-scene-opening]");
  const canvas = page.locator('[data-site-canvas="true"]');
  const headline = page.locator("#hero-heading [data-hero-scramble]");
  await expect(opening).toHaveAttribute("data-scene-opening", "waiting");
  await expect(headline).toHaveCount(3);
  for (const line of await headline.all()) {
    await expect(line).toHaveAttribute("data-scramble-state", "settled");
    await expect(line).toBeVisible();
  }
  await expect(page.locator("#home a[data-spectrum-contact-cta]").first()).toBeVisible();
  await expect(root).toHaveAttribute("data-entry-ready", "true");

  await expect(canvas).toHaveAttribute("data-canvas-ready", "true", { timeout: 30_000 });
  await expect(opening).not.toBeAttached({ timeout: 5_000 });
  await expect(root).toHaveAttribute("data-scene-open", "true");
  await expect
    .poll(() =>
      page.evaluate(() => ({
        compileMode: window.__NOIR_COMPILE_MODE__,
        sceneStatus: window.__NOIR_SCENE_STATUS__,
      })),
    )
    .toEqual({ compileMode: expect.stringMatching(/^(async|sync)$/), sceneStatus: "ready" });
  await expect(canvas).toHaveCSS("opacity", "1");
});

test("leaves the page free while the scene is on its way", async ({ page }) => {
  await page.route("**/assets/v1/model/noir-adjusted-*.glb", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 4_500));
    await route.continue();
  });

  await page.goto("/?effects=full", { waitUntil: "domcontentloaded" });

  const root = page.locator("html");
  const opening = page.locator("[data-scene-opening]");
  await expect(root).toHaveAttribute("data-entry-symbol-complete", "true", { timeout: 4_000 });
  await expect(opening).toHaveAttribute("data-scene-opening", "waiting");

  await page.evaluate(() => window.scrollTo({ behavior: "instant", top: 600 }));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  await expect(opening).toHaveAttribute("data-scene-opening", "waiting");
});

test("keeps the symbol in its place when there is no scene to open", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });

  await page.goto("/", { waitUntil: "domcontentloaded" });

  const opening = page.locator("[data-scene-opening]");
  await expect(opening).toHaveAttribute("data-scene-opening", "still");
  await expect(opening.locator("svg").last()).toBeVisible();
  await expect(page.locator("#hero-heading")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-effects", "failed");
});
