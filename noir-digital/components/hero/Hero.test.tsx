import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { Hero } from "@/components/hero/Hero";
import { heroHeadlineLines, heroLabels, heroSupportLines } from "@/data/content";

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset["entryReady"];
  delete document.documentElement.dataset["routeTransition"];
});

describe("Hero", () => {
  it("renders one semantic headline with the exact locked lines", () => {
    render(<Hero />);
    const heading = screen.getByRole("heading", { level: 1 });

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    for (const line of heroHeadlineLines) {
      expect(within(heading).getByText(line)).toBeInTheDocument();
    }
  });

  it("preserves all supporting copy in the DOM", () => {
    render(<Hero />);

    for (const label of heroLabels) expect(screen.getByText(label)).toBeInTheDocument();
    for (const line of heroSupportLines) expect(screen.getByText(line)).toBeInTheDocument();
  });

  it("exposes the shared contact action in the desktop hero composition", () => {
    const view = render(<Hero />);

    expect(screen.getByRole("link", { name: "Entrar em contato", hidden: true })).toHaveAttribute(
      "href",
      "/contato",
    );
    expect(view.container.querySelector('[data-hero-action-row="true"]')).toBeInTheDocument();
  });

  it("assigns the copied decode timing to every visible hero line", () => {
    const view = render(<Hero />);
    const decodedLines = Array.from(
      view.container.querySelectorAll<HTMLElement>("[data-hero-scramble]"),
    );

    expect(decodedLines).toHaveLength(8);
    expect(decodedLines.map((line) => line.dataset["scrambleText"])).toEqual([
      ...heroLabels,
      ...heroSupportLines,
      ...heroHeadlineLines,
    ]);
    expect(
      decodedLines
        .slice(0, 5)
        .map((line) => [line.dataset["scrambleDelay"], line.dataset["scrambleLetterDelay"]]),
    ).toEqual(Array.from({ length: 5 }, () => ["0", "10"]));
    expect(
      decodedLines
        .slice(5, 8)
        .map((line) => [line.dataset["scrambleDelay"], line.dataset["scrambleLetterDelay"]]),
    ).toEqual([
      ["0", "50"],
      ["120", "50"],
      ["240", "50"],
    ]);
  });

  it("shows every word on the static page, before any script runs", () => {
    const page = document.createElement("div");
    page.innerHTML = renderToString(<Hero />);
    const lines = Array.from(page.querySelectorAll<HTMLElement>("[data-hero-scramble]"));

    expect(lines).toHaveLength(8);
    for (const line of lines) expect(line).toHaveAttribute("data-scramble-state", "settled");
    expect(page.querySelector('[data-scene-opening="waiting"]')).not.toBeNull();
  });

  it("decodes only once a change of page has uncovered the words", async () => {
    document.documentElement.dataset["routeTransition"] = "true";
    const view = render(<Hero />);
    const hero = view.container.querySelector<HTMLElement>("#home");
    const readStates = () =>
      Array.from(
        view.container.querySelectorAll<HTMLElement>("[data-hero-scramble]"),
        (line) => line.dataset["scrambleState"],
      );

    await waitFor(() => expect(hero).toHaveAttribute("data-scramble-in-view", "true"));
    expect(hero).toHaveAttribute("data-scramble-active", "false");
    expect(new Set(readStates())).toEqual(new Set(["waiting"]));

    await act(async () => {
      delete document.documentElement.dataset["routeTransition"];
      await Promise.resolve();
    });
    await waitFor(() => expect(hero).toHaveAttribute("data-scramble-active", "true"));
    expect(readStates()).not.toContain("waiting");
  });

  it("exposes a stable decorative anchor for the fixed 3D scene", () => {
    const view = render(<Hero />);
    const anchor = view.container.querySelector('[data-scene-anchor="hero"]');

    expect(anchor).toBeInTheDocument();
    expect(anchor).toHaveAttribute("aria-hidden", "true");
  });

  it("keeps the positioning statement out of the hero", () => {
    render(<Hero />);
    expect(
      screen.queryByText(/Unimos posicionamento, design e tecnologia/),
    ).not.toBeInTheDocument();
  });

  it("gives its contact action the emphasis style", () => {
    render(<Hero />);
    expect(screen.getByRole("link", { name: "Entrar em contato", hidden: true })).toHaveAttribute(
      "data-emphasis",
      "true",
    );
  });

  it("uses a CSS-only mobile contract for desktop supporting labels", () => {
    const css = readFileSync(join(process.cwd(), "components/hero/Hero.module.css"), "utf8");
    const tokens = readFileSync(join(process.cwd(), "styles/tokens.css"), "utf8");

    expect(css).toContain("grid-template-areas");
    expect(css).toMatch(/\.heroGrid\s*\{[^}]*z-index:\s*3/);
    for (const area of ["disciplines", "promise", "action", "headline"]) {
      expect(css).toContain(area);
    }
    expect(css).toContain("@media (max-width: 767px)");
    expect(css).toContain("@media (min-width: 768px)");
    expect(tokens).toMatch(/--text-axis:\s*26px/);
    expect(tokens).toMatch(/@media \(min-width: 768px\)[\s\S]*--text-axis:\s*66px/);
    expect(css).toMatch(
      /@media \(min-width: 768px\)[\s\S]*\.disciplines\s*\{[^}]*left:\s*var\(--text-axis\)/,
    );
    expect(css).toMatch(/\.desktopSupport[\s\S]*display:\s*none/);
    expect(css).toMatch(/\.heroCtaSlot[\s\S]*display:\s*none/);
    expect(css).toMatch(
      /@media \(max-width: 767px\)[\s\S]*\.actionRow\s*\{[^}]*display:\s*flex[^}]*grid-area:\s*action[^}]*flex-direction:\s*column/,
    );
    expect(css).toMatch(
      /@media \(max-width: 767px\)[\s\S]*\.heroCtaSlot\s*\{[^}]*display:\s*block[^}]*width:\s*min\(100%, 260px\)/,
    );
    expect(css).toMatch(
      /@media \(max-width: 767px\)[\s\S]*\.heroGrid\s*\{[^}]*min-height:\s*100svh[^}]*grid-template-rows:\s*auto 1fr auto/,
    );
    expect(css).toContain('.headline > [data-hero-scramble="true"]');
    expect(css).toContain('[data-scramble-visual="true"]');
    expect(css).toContain('[data-scramble-measure="true"]');
    expect(css).not.toContain(".actionRow::before");
    expect(css).toMatch(
      /@media \(min-width: 768px\)[\s\S]*\.actionRow\s*\{[^}]*top:\s*calc\(81\.5svh \+ 24px\)[^}]*right:\s*auto[^}]*left:\s*50%[^}]*width:\s*min\(calc\(100vw - 64px\), 840px\)[^}]*max-width:\s*840px[^}]*transform:\s*translateX\(-50%\)/,
    );
    expect(css).toMatch(
      /@media \(min-width: 768px\)[\s\S]*\.heroCtaSlot\s*\{[^}]*grid-column:\s*3[^}]*padding-left:\s*0[^}]*border-left:\s*0/,
    );
    expect(css).toMatch(
      /@media \(min-width: 768px\)[\s\S]*\.headline\s*\{[^}]*top:\s*calc\(55\.5svh \+ 24px\)/,
    );
    expect(css).toMatch(
      /@media \(min-width: 768px\) and \(max-width: 1279px\)[\s\S]*\.headline\s*\{[^}]*top:\s*calc\(57svh \+ 20px\)/,
    );
    expect(css).toMatch(
      /@media \(min-width: 768px\) and \(max-width: 1279px\)[\s\S]*\.actionRow\s*\{[^}]*top:\s*calc\(80\.5svh \+ 20px\)/,
    );
    expect(css).toMatch(
      /@media \(min-width: 768px\) and \(max-height: 720px\)[\s\S]*\.headline\s*\{[^}]*top:\s*calc\(18\.5svh \+ 20px\)[^}]*left:\s*var\(--text-axis\)/,
    );
    expect(css).toMatch(/\.headline\s*\{[^}]*font:\s*var\(--role-display-l\)/);
    expect(css).toMatch(
      /@media \(min-width: 768px\) and \(max-height: 720px\)[\s\S]*\.actionRow\s*\{[^}]*top:\s*calc\(66\.8svh \+ 20px\)[^}]*right:\s*auto[^}]*left:\s*50%[^}]*width:\s*min\(calc\(100vw - 64px\), 840px\)[^}]*max-width:\s*840px[^}]*grid-template-columns:\s*minmax\(0, 1fr\) 1px minmax\(220px, 260px\)[^}]*column-gap:\s*clamp\(24px, 3vw, 40px\)/,
    );
    expect(css).toMatch(
      /@media \(min-width: 768px\) and \(max-width: 899px\)[\s\S]*\.actionRow\s*\{[^}]*width:\s*calc\(100vw - 64px\)[^}]*max-width:\s*760px[^}]*grid-template-columns:\s*minmax\(0, 1fr\) 1px minmax\(200px, 220px\)[^}]*column-gap:\s*16px/,
    );
  });
});
