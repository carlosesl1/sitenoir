import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { SystemArticle } from "@/components/systems/SystemArticle";
import { SystemsIndex } from "@/components/systems/SystemsIndex";
import { systems } from "@/data/systems";

afterEach(cleanup);

const indexed = systems.map((system, index) => ({ index, system }));

describe("systems index", () => {
  it("links every system to its page and closes with one main action", () => {
    render(<SystemsIndex systems={systems} />);

    expect(screen.getByRole("heading", { level: 1, name: "Sistemas" })).toBeInTheDocument();
    const list = screen.getByRole("list");
    const links = within(list).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/sistemas/mizeo",
      "/sistemas/clareza",
      "/sistemas/taste",
    ]);
    for (const name of ["Mizeo", "Clareza", "TASTE"]) {
      expect(screen.getByRole("heading", { level: 3, name })).toBeInTheDocument();
    }
    expect(screen.getByRole("link", { name: "Conversar sobre um sistema" })).toHaveAttribute(
      "href",
      "/contato",
    );
  });
});

describe("system page", () => {
  it("tells what the system is, what it does and where to go next", () => {
    const [mizeo, ...others] = indexed;
    if (!mizeo) throw new Error("Mizeo is missing");
    render(<SystemArticle current={mizeo} others={others} />);

    expect(screen.getByRole("heading", { level: 1, name: "Mizeo" })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Sistemas" })[0]).toHaveAttribute(
      "href",
      "/sistemas",
    );
    for (const heading of ["Visão geral", "O que faz", "Como funciona", "Onde funciona"]) {
      expect(screen.getByRole("heading", { level: 2, name: heading })).toBeInTheDocument();
    }
    expect(screen.getByRole("heading", { level: 3, name: "Estoque por foto" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Quero participar do piloto" })).toHaveAttribute(
      "href",
      "/contato",
    );
    expect(document.querySelector('a[href="/sistemas/mizeo"]')).toBeNull();
    expect(screen.getByRole("heading", { level: 3, name: "Clareza" }).closest("a")).toHaveAttribute(
      "href",
      "/sistemas/clareza",
    );
  });

  it("sends Clareza's main action to sign-up and links its own site", () => {
    const clareza = indexed.find(({ system }) => system.slug === "clareza");
    if (!clareza) throw new Error("Clareza is missing");
    render(<SystemArticle current={clareza} others={[]} />);

    expect(screen.getByRole("link", { name: "Criar conta grátis" })).toHaveAttribute(
      "href",
      "https://app.useclareza.com/",
    );
    expect(screen.getByRole("link", { name: "Conhecer o site do Clareza" })).toHaveAttribute(
      "href",
      "https://useclareza.com/",
    );
    expect(screen.getByRole("link", { name: "useclareza.com" })).toHaveAttribute(
      "href",
      "https://useclareza.com/",
    );
    expect(screen.queryByRole("heading", { name: "Outros sistemas" })).toBeNull();
  });
});
