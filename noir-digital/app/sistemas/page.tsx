import type { Metadata } from "next";

import { SiteHeader } from "@/components/header/SiteHeader";
import { SystemsIndex } from "@/components/systems/SystemsIndex";
import { systems } from "@/data/systems";
import { PrincipleSceneProvider } from "@/features/principles/PrincipleSceneProvider";
import { ScrollProvider } from "@/features/scroll/ScrollProvider";

export const metadata: Metadata = {
  title: "Sistemas | NOIR DIGITAL",
  description:
    "Mizeo, Clareza e TASTE: os sistemas que a NOIR Digital cria e coloca no ar para restaurantes, projetos com agentes de IA e moda.",
  alternates: {
    canonical: "/sistemas",
  },
};

export default function SystemsPage() {
  return (
    <ScrollProvider>
      <PrincipleSceneProvider>
        <SiteHeader sectionLinksBase="/" />
        <main id="main-content">
          <SystemsIndex systems={systems} />
        </main>
      </PrincipleSceneProvider>
    </ScrollProvider>
  );
}
