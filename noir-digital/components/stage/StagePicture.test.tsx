import { readFileSync } from "node:fs";
import { join } from "node:path";

import { cleanup, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { Lineup } from "@/components/stage/Lineup";
import { STAGE_LIGHT_SHAPE, StageLight } from "@/components/stage/StageLight";
import { StagePicture } from "@/components/stage/StagePicture";

afterEach(cleanup);

const picture = { alt: "Uma tela", height: 800, src: "/systems/tela.webp", width: 1200 };

describe("StagePicture", () => {
  it("gives phones their own copy and everyone else the picture", () => {
    const { container } = render(<StagePicture focus="20% 50%" picture={picture} />);

    const source = container.querySelector("source");
    expect(source).toHaveAttribute("media", "(max-width: 480px)");
    expect(source).toHaveAttribute("srcset", "/systems/tela-celular.webp");
    const image = screen.getByAltText("Uma tela");
    expect(image).toHaveAttribute("src", "/systems/tela.webp");
    expect(image).toHaveAttribute("loading", "lazy");
    expect(image.style.getPropertyValue("--focus")).toBe("20% 50%");
  });

  it("asks for the pictures of the first screen before the rest", () => {
    render(<StagePicture picture={picture} priority />);

    const image = screen.getByAltText("Uma tela");
    expect(image).toHaveAttribute("fetchpriority", "high");
    expect(image).not.toHaveAttribute("loading");
  });
});

describe("Lineup", () => {
  it("leaves for later the two people a phone does not show", () => {
    const figure = (alt: string) => ({ ...picture, alt });
    render(
      <Lineup
        figures={[figure("um"), figure("dois"), figure("três"), figure("quatro")]}
        phone={figure("celular")}
        priority
      />,
    );

    const waiting = screen
      .getAllByRole("img")
      .filter((image) => image.getAttribute("loading") === "lazy");
    expect(waiting.map((image) => image.getAttribute("alt"))).toEqual(["dois", "quatro"]);
  });
});

describe("StageLight", () => {
  it("asks for the picture of the styles in the head of the exported page", () => {
    const page = renderToString(
      <html lang="pt-BR">
        <head />
        <body>
          <StageLight />
        </body>
      </html>,
    );

    const [head = ""] = page.split("<body>");
    const early = head.match(/<link rel="preload"[^>]*>/)?.[0];
    expect(early).toContain(`href="${STAGE_LIGHT_SHAPE}"`);
    // Browsers ask for the picture of a mask this way. Without it, they would load it twice.
    expect(early).toContain('as="image" crossorigin=""');
    const css = readFileSync(join(process.cwd(), "components/stage/Stage.module.css"), "utf8");
    expect(css).toContain(`url("${STAGE_LIGHT_SHAPE}")`);
  });
});
