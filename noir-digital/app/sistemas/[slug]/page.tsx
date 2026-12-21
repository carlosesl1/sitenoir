import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { SiteHeader } from "@/components/header/SiteHeader";
import { SystemArticle } from "@/components/systems/SystemArticle";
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

export default async function SystemPage({ params }: SystemPageProps) {
  const { slug } = await params;
  const index = systems.findIndex((candidate) => candidate.slug === slug);
  const system = systems[index];
  if (!system) notFound();

  const others = systems
    .map((candidate, position) => ({ index: position, system: candidate }))
    .filter((entry) => entry.system.slug !== system.slug);

  return (
    <ScrollProvider>
      <PrincipleSceneProvider>
        <SiteHeader sectionLinksBase="/" />
        <main id="main-content">
          <SystemArticle current={{ index, system }} others={others} />
        </main>
      </PrincipleSceneProvider>
    </ScrollProvider>
  );
}
