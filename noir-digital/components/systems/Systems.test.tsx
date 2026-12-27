import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SystemPage } from "@/components/systems/SystemPage";
import { SystemsIndex } from "@/components/systems/SystemsIndex";
import { getSystem, type SystemSlug, systems } from "@/data/systems";

afterEach(cleanup);

function renderPage(slug: SystemSlug) {
  const system = getSystem(slug);
  if (!system) throw new Error(`${slug} is missing`);
  render(<SystemPage others={systems.filter((other) => other.slug !== slug)} system={system} />);
  return system;
}

describe("systems index", () => {
  it("opens one door for each system and closes with one main action", () => {
    render(<SystemsIndex systems={systems} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Sistemas feitos na NOIR" }),
    ).toBeInTheDocument();
    const doors = [
      ["Do pedido ao estoque, num só lugar", "/sistemas/mizeo"],
      ["Retome de onde parou", "/sistemas/clareza"],
      ["Uma foto. Três looks em você.", "/sistemas/taste"],
    ] as const;
    for (const [name, href] of doors) {
      const heading = screen.getByRole("heading", { level: 2, name });
      expect(within(heading).getByRole("link")).toHaveAttribute("href", href);
    }
    expect(screen.getByRole("link", { name: "Conversar sobre um sistema" })).toHaveAttribute(
      "href",
      "/contato",
    );
  });
});

describe("system page", () => {
  it("opens and closes with the same action and tells one story in four moments", () => {
    renderPage("mizeo");

    expect(
      screen.getByRole("heading", { level: 1, name: "Do pedido ao estoque, num só lugar" }),
    ).toBeInTheDocument();
    const actions = screen.getAllByRole("link", { name: "Quero participar do piloto" });
    expect(actions.map((action) => action.getAttribute("href"))).toEqual(["/contato", "/contato"]);
    expect(screen.getByRole("link", { name: "Abrir a demonstração" })).toHaveAttribute(
      "href",
      "https://mizeo.noirdigital.com.br/demo",
    );

    const moments = within(screen.getByRole("list")).getAllByRole("heading", { level: 3 });
    expect(moments.map((moment) => moment.textContent)).toEqual([
      "Pedido",
      "Cozinha",
      "Estoque",
      "Compra",
    ]);
    expect(
      screen.getByRole("heading", { level: 2, name: "A foto da folha vira estoque" }),
    ).toBeInTheDocument();
  });

  it("leads to the other systems and not to itself", () => {
    renderPage("mizeo");

    const others = screen.getByRole("navigation", { name: "Outros sistemas" });
    expect(
      within(others)
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual(["/sistemas/clareza", "/sistemas/taste"]);
    expect(document.querySelector('a[href="/sistemas/mizeo"]')).toBeNull();
  });

  it("sends Clareza's main action to sign-up and links its own site", () => {
    renderPage("clareza");

    for (const action of screen.getAllByRole("link", { name: "Criar conta grátis" })) {
      expect(action).toHaveAttribute("href", "https://app.useclareza.com/");
    }
    expect(screen.getByRole("link", { name: "Conhecer o site do Clareza" })).toHaveAttribute(
      "href",
      "https://useclareza.com/",
    );
  });

  it("shows TASTE from the photo to the outfits and says they were made by AI", () => {
    renderPage("taste");

    expect(screen.getByText("Sua foto")).toBeInTheDocument();
    expect(screen.getAllByAltText(/^A mesma mulher com/)).toHaveLength(3);
    expect(screen.getByText(/criados por IA/)).toBeInTheDocument();
  });
});
