import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import type { Picture } from "@/components/stage/Picture";
import { phoneCopyOf } from "@/components/stage/StagePicture";
import { getSystem, type SystemProduct, systems } from "@/data/systems";
import systemsDictionary from "@/features/i18n/en-systems.json";

const dictionary: Readonly<Record<string, string>> = systemsDictionary;

function picturesOf({ closing, opening, scene, tour }: SystemProduct): Picture[] {
  const { cast } = opening;
  return [
    ...("figures" in cast ? [...cast.figures, cast.phone] : [cast.wide, cast.phone]),
    ...tour.moments.flatMap(({ photo, piece }) => [photo, piece]),
    ...(scene
      ? [scene.photo, scene.phone, scene.piece].filter((entry) => entry !== undefined)
      : []),
    closing.photo,
  ];
}

function titlesOf({ closing, opening, scene, tour }: SystemProduct): string[] {
  return [
    opening.title.join(" "),
    tour.title,
    ...tour.moments.map(({ title }) => title),
    ...(scene ? [scene.title] : []),
    closing.title,
  ];
}

function linesOf({ closing, opening, scene, tour }: SystemProduct): string[] {
  return [
    opening.line,
    tour.line,
    ...tour.moments.flatMap(({ line }) => (line ? [line] : [])),
    ...(scene ? [scene.line] : []),
    closing.line,
  ];
}

function copyOf(system: SystemProduct): string[] {
  const { closing, note, opening } = system;
  return [
    ...opening.title,
    ...titlesOf(system).slice(1),
    ...linesOf(system),
    ...picturesOf(system).flatMap(({ alt }) => (alt ? [alt] : [])),
    ...("figures" in opening.cast
      ? opening.cast.figures.flatMap(({ label }) => (label ? [label] : []))
      : []),
    ...(opening.link ? [opening.link.label] : []),
    closing.action,
    note,
  ];
}

/** Width and height written in a WebP file, whichever of its three formats it uses. */
function webpSize(path: string): { width: number; height: number } {
  const file = readFileSync(path);
  const format = file.toString("latin1", 12, 16);
  if (format === "VP8X") {
    return { width: file.readUIntLE(24, 3) + 1, height: file.readUIntLE(27, 3) + 1 };
  }
  if (format === "VP8L") {
    const bits = file.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return { width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff };
}

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;

describe("systems", () => {
  it("publishes Mizeo, Clareza and TASTE, each at its own address", () => {
    expect(systems.map(({ slug }) => slug)).toEqual(["mizeo", "clareza", "taste"]);
    expect(getSystem("clareza")?.name).toBe("Clareza");
    expect(getSystem("nao-existe")).toBeUndefined();
  });

  it("lights each system in a colour of its own", () => {
    const tones = systems.map(({ tone }) => tone);
    expect(new Set(tones).size).toBe(systems.length);
  });

  it.each(systems)("keeps the words of $name short enough to read at a glance", (system) => {
    expect(titlesOf(system).filter((title) => words(title) > 7)).toEqual([]);
    expect(linesOf(system).filter((line) => words(line) > 18)).toEqual([]);
    expect(system.seoDescription.length).toBeLessThanOrEqual(170);
  });

  it.each(systems)("tells the story of $name in four moments", (system) => {
    const titles = system.tour.moments.map(({ title }) => title);
    expect(titles).toHaveLength(4);
    expect(new Set(titles).size).toBe(4);
  });

  it.each(systems)("translates every line of $name", (system) => {
    expect(copyOf(system).filter((text) => !(text in dictionary))).toEqual([]);
  });

  it.each(systems)("shows pictures of $name that exist, in the size they declare", (system) => {
    for (const picture of picturesOf(system)) {
      expect(picture.src).toMatch(/^\/systems\/[a-z0-9-]+\.webp$/);
      const path = join(process.cwd(), "public", picture.src);
      expect(existsSync(path), picture.src).toBe(true);
      expect({ src: picture.src, ...webpSize(path) }).toEqual({
        src: picture.src,
        width: picture.width,
        height: picture.height,
      });
    }
  });

  it.each(systems)("keeps a lighter copy of every picture of $name for phones", (system) => {
    for (const { height, src, width } of picturesOf(system)) {
      const copy = phoneCopyOf(src);
      const path = join(process.cwd(), "public", copy);
      expect(existsSync(path), copy).toBe(true);
      expect(statSync(path).size, copy).toBeLessThan(
        statSync(join(process.cwd(), "public", src)).size,
      );
      const size = webpSize(path);
      expect(size.width, copy).toBeLessThanOrEqual(width);
      expect(size.height, copy).toBeLessThanOrEqual(height);
    }
  });

  it.each(systems)("describes every real piece of $name", ({ opening, scene, tour }) => {
    const { cast } = opening;
    const pieces = [
      cast.phone,
      ...("figures" in cast ? cast.figures : [cast.wide]),
      ...tour.moments.map(({ piece }) => piece),
      ...[scene?.phone, scene?.piece].filter((entry) => entry !== undefined),
    ];
    expect(pieces.filter(({ alt }) => alt.length < 20)).toEqual([]);
  });

  it("publishes no picture that no page uses", () => {
    const used = new Set(systems.flatMap(picturesOf).flatMap(({ src }) => [src, phoneCopyOf(src)]));
    const published = readdirSync(join(process.cwd(), "public/systems"));
    expect(published.filter((file) => !used.has(`/systems/${file}`))).toEqual([]);
  });

  it("says what is sample data and what was made by AI", () => {
    expect(getSystem("mizeo")?.note).toMatch(/fictícios.*ilustrativas/);
    expect(getSystem("clareza")?.note).toMatch(/de exemplo/);
    expect(getSystem("taste")?.note).toMatch(/criados por IA/);
  });

  it("links only to addresses outside the site over HTTPS", () => {
    for (const { closing, opening } of systems) {
      for (const href of [closing.href, opening.link?.href]) {
        if (href !== undefined) expect(href).toMatch(/^https:\/\//);
      }
    }
  });
});
