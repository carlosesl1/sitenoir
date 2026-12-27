import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteHeader } from "@/components/header/SiteHeader";
import { SystemPage } from "@/components/systems/SystemPage";
import { getSystem, systems } from "@/data/systems";
import { PrincipleSceneProvider } from "@/features/principles/PrincipleSceneProvider";
import { ScrollProvider } from "@/features/scroll/ScrollProvider";

type SystemPageProps = {
  readonly params: Promise<{ readonly slug: string }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return systems.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: SystemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const system = getSystem(slug);
  if (!system) return {};

  const title = `${system.name}: ${system.category} | NOIR DIGITAL`;
  return {
    title,
    description: system.seoDescription,
    alternates: {
      canonical: `/sistemas/${system.slug}`,
    },
    openGraph: {
      type: "website",
      title,
      description: system.seoDescription,
    },
  };
}

export default async function SystemRoute({ params }: SystemPageProps) {
  const { slug } = await params;
  const system = getSystem(slug);
  if (!system) notFound();

  return (
    <ScrollProvider>
      <PrincipleSceneProvider>
        <SiteHeader contactOnFirstScreen sectionLinksBase="/" />
        <main id="main-content">
          <SystemPage
            others={systems.filter((candidate) => candidate.slug !== system.slug)}
            system={system}
          />
        </main>
      </PrincipleSceneProvider>
    </ScrollProvider>
  );
}
