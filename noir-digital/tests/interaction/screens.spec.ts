import { expect, type Page, test } from "@playwright/test";

/** Upright, on their side, low and wide: the common screens where the layout has less room than its width suggests. */
const SCREENS = [
  [360, 660],
  [390, 664],
  [820, 1180],
  [844, 390],
  [1024, 768],
  [1280, 551],
  [1366, 641],
  [1536, 730],
  [1920, 945],
] as const;

interface Box {
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  readonly text: string;
  readonly top: number;
}

/** Each line of text as it is seen: without its element's spare width, nor the empty space over and under the letters. */
function readLines(page: Page, selector: string): Promise<Box[]> {
  return page.locator(selector).evaluateAll((elements) =>
    elements.flatMap((element) => {
      const lines = [];
      const words = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      while (words.nextNode()) {
        if (!words.currentNode.parentElement?.checkVisibility({ visibilityProperty: true }))
          continue;
        range.selectNodeContents(words.currentNode);
        for (const { bottom, height, left, right, top } of range.getClientRects()) {
          lines.push({
            bottom: bottom - height * 0.2,
            left,
            right,
            text: element.textContent ?? "",
            top: top + height * 0.2,
          });
        }
      }
      return lines;
    }),
  );
}

function overlap(first: Box, second: Box): boolean {
  return (
    first.left < second.right &&
    second.left < first.right &&
    first.top < second.bottom &&
    second.top < first.bottom
  );
}

test.beforeEach(({ viewport }) => {
  test.skip((viewport?.width ?? 0) < 768, "Each test sets its own screens");
});

test("fits the first screen of the home page", async ({ page }) => {
  await page.goto("/?effects=off");
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    const screen = `${width}x${height}`;
    const title = await readLines(page, "#hero-heading");
    const rest = [
      ...(await readLines(page, "#home a[data-spectrum-contact-cta]")),
      ...(await readLines(page, "#home li, #home p")),
      ...(await readLines(page, "[class*='clock'], [class*='statusCoordinates']")),
    ];
    expect(title.length, screen).toBeGreaterThanOrEqual(3);
    for (const line of rest) {
      expect(line.bottom, `${screen}: ${line.text}`).toBeLessThanOrEqual(height);
      const covered = [...title, ...rest].filter(
        (other) => other.text !== line.text && overlap(line, other),
      );
      expect(covered, `${screen}: ${line.text}`).toEqual([]);
    }
  }
});

test("keeps the address in the footer clear of the networks", async ({ page }) => {
  await page.goto("/?effects=off");
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    const [address] = await readLines(page, "#contact a[href^='mailto:']");
    if (!address) throw new Error("The footer has no address");
    const networks = await readLines(page, "#contact a[target='_blank']");
    const wide = { ...address, right: address.right + 16 };
    expect(
      networks.filter((network) => overlap(wide, network)),
      `${width}x${height}`,
    ).toEqual([]);
  }
});

test("keeps the first post's text beside its cover", async ({ page }) => {
  await page.goto("/blog/");
  await page.evaluate(() => document.fonts.ready);

  for (const [width, height] of SCREENS) {
    await page.setViewportSize({ width, height });
    const cover = await page.locator("a[data-featured='true'] img").boundingBox();
    if (!cover) throw new Error("The first post has no cover");
    const picture = {
      bottom: cover.y + cover.height,
      left: cover.x,
      right: cover.x + cover.width,
      text: "cover",
      top: cover.y,
    };
    const words = await readLines(page, "a[data-featured='true'] > span:last-child");
    expect(
      words.filter((word) => overlap(picture, word)),
      `${width}x${height}`,
    ).toEqual([]);
  }
});
