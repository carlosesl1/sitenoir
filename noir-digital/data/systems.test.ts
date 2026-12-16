import { existsSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { getSystem, systems } from "@/data/systems";
import systemsDictionary from "@/features/i18n/en-systems.json";

const dictionary: Readonly<Record<string, string>> = systemsDictionary;

function copyOf(system: (typeof systems)[number]): string[] {
  return [
    system.category,
    system.status,
    system.summary,
    system.headline,
    system.description,
    system.audience,
    system.problem,
    ...system.features.flatMap(({ body, title }) => [title, body]),
    ...system.steps.flatMap(({ body, title }) => [title, body]),
    ...system.platforms,
    ...system.screens.map(({ alt }) => alt),
    system.screensNote,
    system.closing.title,
    system.closing.body,
    system.closing.action,
    ...(system.website ? [system.website.label] : []),
  ];
}

describe("systems", () => {
  it("publishes Mizeo, Clareza and TASTE, each at its own address", () => {
    expect(systems.map(({ slug }) => slug)).toEqual(["mizeo", "clareza", "taste"]);
    expect(getSystem("clareza")?.name).toBe("Clareza");
    expect(getSystem("nao-existe")).toBeUndefined();
  });

  it("lights each system's icon in a colour of its own", () => {
    const tones = systems.map(({ tone }) => tone);
    expect(new Set(tones).size).toBe(systems.length);
  });

  it.each(systems)("gives $name a full page", (system) => {
    expect(system.features).toHaveLength(6);
    expect(system.steps).toHaveLength(4);
    expect(system.platforms.length).toBeGreaterThan(0);
    expect(system.seoDescription.length).toBeLessThanOrEqual(170);
    expect(new Set(system.features.map(({ title }) => title)).size).toBe(6);
  });

  it.each(systems)("translates every line of $name", (system) => {
    expect(copyOf(system).filter((text) => !(text in dictionary))).toEqual([]);
  });

  it.each(systems)("shows real screens of $name, each with a description", (system) => {
    expect(system.screens.length).toBeGreaterThan(0);
    for (const screen of system.screens) {
      expect(screen.src).toMatch(/^\/systems\/[a-z-]+\.webp$/);
      expect(existsSync(join(process.cwd(), "public", screen.src))).toBe(true);
      expect(screen.alt.length).toBeGreaterThan(20);
    }
  });

  it("says that TASTE's people and outfits were made by AI", () => {
    expect(getSystem("taste")?.screensNote).toMatch(/criados por IA/);
  });

  it("links only to addresses outside the site over HTTPS", () => {
    for (const system of systems) {
      for (const href of [system.closing.href, system.website?.href]) {
        if (href !== undefined) expect(href).toMatch(/^https:\/\//);
      }
    }
  });
});
