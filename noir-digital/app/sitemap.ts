import type { MetadataRoute } from "next";

import { caseStudies } from "@/data/case-studies";
import { systems } from "@/data/systems";
import { getAllBlogPosts } from "@/features/blog/posts";
import { pageUrl, resolveSiteUrl } from "@/features/seo/site";

export const dynamic = "force-static";

// biome-ignore lint/style/noDefaultExport: Next.js metadata routes require a default export.
export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = resolveSiteUrl(process.env["NEXT_PUBLIC_SITE_URL"]);
  if (siteUrl === undefined) {
    return [];
  }

  return [
    {
      url: siteUrl.href,
      changeFrequency: "yearly",
      priority: 1,
    },
    {
      url: pageUrl(siteUrl, "services"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: pageUrl(siteUrl, "contato"),
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: pageUrl(siteUrl, "privacidade"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: pageUrl(siteUrl, "termos"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    ...caseStudies.map(({ slug }) => ({
      url: pageUrl(siteUrl, `services/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: pageUrl(siteUrl, "sistemas"),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...systems.map(({ slug }) => ({
      url: pageUrl(siteUrl, `sistemas/${slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    {
      url: pageUrl(siteUrl, "blog"),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...getAllBlogPosts().map(({ date, slug }) => ({
      url: pageUrl(siteUrl, `blog/${slug}`),
      lastModified: date,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
