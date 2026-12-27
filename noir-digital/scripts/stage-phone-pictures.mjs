// Makes the copy that phones take of every picture on the systems pages: <name>-celular.webp, beside the picture.
//
//   node scripts/stage-phone-pictures.mjs [name ...]
//
// Run it after changing a picture, or the focus of a photo, in data/systems.ts. A photo is cut to the part a phone
// shows of it, around the same focus as on the page, so it is lighter and nothing moves on the screen.
import { statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

import { systems } from "../data/systems.ts";

/**
 * What each kind of picture needs on a phone, close to two pixels for each point of the screen. `shape` is the width
 * over the height of its frame on the widest phone, and only photos that fill a frame have one.
 */
const KINDS = {
  wideScreen: { width: 1080 },
  phoneScreen: { width: 520 },
  figure: { height: 720, shape: 0.6 },
  moment: { height: 1120, shape: 0.8 },
  quarter: { height: 720, shape: 0.67 },
  scene: { height: 1040, shape: 0.72 },
  world: { height: 880, shape: 1.1 },
  beside: { width: 500 },
  besideWide: { width: 640 },
  low: { width: 600 },
  bleed: { width: 1200 },
  corner: { width: 132 },
  scenePhone: { width: 440 },
  scenePiece: { width: 420 },
};

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const only = process.argv.slice(2);

/** Every place a picture stands in, with the focus the page gives it there. */
function* usesOf({ closing, opening, scene, tour }) {
  const { cast } = opening;
  yield { kind: "phoneScreen", picture: cast.phone };
  if ("wide" in cast) yield { kind: "wideScreen", picture: cast.wide };
  else for (const picture of cast.figures) yield { kind: "figure", picture };
  for (const { focus, photo, piece, place, size } of tour.moments) {
    yield { focus, kind: size === "quarter" ? "quarter" : "moment", picture: photo };
    const wide = place === "beside" && piece.width > piece.height;
    yield { kind: wide ? "besideWide" : place, picture: piece };
  }
  if (scene) {
    yield { focus: scene.focus, kind: "scene", picture: scene.photo };
    if (scene.phone) yield { kind: "scenePhone", picture: scene.phone };
    if (scene.piece) yield { kind: "scenePiece", picture: scene.piece };
  }
  yield { focus: closing.focus, kind: "world", picture: closing.photo };
}

/** The part of the picture that stays, and the width it is saved in. */
function planOf(uses) {
  const { height, width } = uses[0].picture;
  const cuts = uses.map(({ focus = "50% 50%", kind }) => {
    const { shape } = KINDS[kind];
    const cut = shape ? Math.min(width, Math.ceil(height * shape)) : width;
    return { left: Math.round((Number.parseFloat(focus) / 100) * (width - cut)), width: cut };
  });
  const left = Math.min(...cuts.map((cut) => cut.left));
  const right = Math.max(...cuts.map((cut) => cut.left + cut.width));
  // A picture in two places keeps its whole width: with one side cut, its focus would no longer match both.
  const whole = new Set(cuts.map((cut) => `${cut.left} ${cut.width}`)).size > 1;
  const region = whole ? { left: 0, width } : { left, width: right - left };
  const scale = Math.max(
    ...uses.map(({ kind }) => {
      const { height: wantedHeight, width: wantedWidth } = KINDS[kind];
      return wantedWidth ? wantedWidth / width : wantedHeight / height;
    }),
  );
  return {
    region: { ...region, height, top: 0 },
    width: Math.round(region.width * Math.min(1, scale)),
  };
}

const pictures = new Map();
for (const use of systems.flatMap((system) => [...usesOf(system)])) {
  pictures.set(use.picture.src, [...(pictures.get(use.picture.src) ?? []), use]);
}

async function save([src, uses]) {
  const source = path.join(root, "public", src);
  const output = source.replace(/\.webp$/, "-celular.webp");
  const { region, width } = planOf(uses);
  const { height } = await sharp(source)
    .extract(region)
    .resize({ width })
    .webp({ effort: 6, quality: 76, smartSubsample: true })
    .toFile(output);
  const [before, after] = [source, output].map((file) => Math.round(statSync(file).size / 1024));
  console.log(`${path.basename(output)}  ${width}x${height}  ${before} -> ${after} KB`);
}

const chosen = [...pictures].filter(
  ([src]) => only.length === 0 || only.includes(path.basename(src, ".webp")),
);
await Promise.all(chosen.map(save));
