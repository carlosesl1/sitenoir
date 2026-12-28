import { describe, expect, it } from "vitest";

import {
  assetUrl,
  blogPostingJsonLd,
  breadcrumbJsonLd,
  organizationJsonLd,
  pageUrl,
  resolveSiteUrl,
  serializeJsonLd,
} from "@/features/seo/site";

const siteUrl = new URL("https://noir.example/");

describe("site URLs", () => {
  it.each([
    "",
    "http://noir.example",
    "not a url",
    "https://user:secret@noir.example",
  ])("rejects %j as a public site URL", (value) => {
    expect(resolveSiteUrl(value)).toBeUndefined();
  });

  it("builds page URLs with the trailing slash the export serves", () => {
    expect(pageUrl(siteUrl, "")).toBe("https://noir.example/");
    expect(pageUrl(siteUrl, "blog")).toBe("https://noir.example/blog/");
    expect(pageUrl(siteUrl, "/blog/seo-local/")).toBe("https://noir.example/blog/seo-local/");
  });

  it("keeps a base path for pages and assets", () => {
    const nested = new URL("https://noir.example/studio/");

    expect(pageUrl(nested, "blog")).toBe("https://noir.example/studio/blog/");
    expect(assetUrl(nested, "/blog/capa.webp")).toBe("https://noir.example/studio/blog/capa.webp");
  });
});

describe("structured data", () => {
  it("describes the organization with its public profiles", () => {
    const organization = organizationJsonLd(siteUrl);

    expect(organization).toMatchObject({
      "@type": "Organization",
      "@id": "https://noir.example/#organization",
      name: "NOIR DIGITAL",
      url: "https://noir.example/",
      logo: "https://noir.example/stickers/noir-face.png",
    });
    expect(organization["sameAs"]).toContain("https://www.instagram.com/agencianoirdigital/");
  });

  it("describes a post with absolute URLs and its cover", () => {
    const posting = blogPostingJsonLd(siteUrl, {
      category: "Google",
      date: "2026-10-23",
      description: "Resumo do post.",
      image: { alt: "Capa", src: "/blog/seo-local.webp" },
      readingMinutes: 3,
      slug: "seo-local",
      title: "SEO local",
    });

    expect(posting).toMatchObject({
      "@type": "BlogPosting",
      headline: "SEO local",
      datePublished: "2026-10-23",
      image: ["https://noir.example/blog/seo-local.webp"],
      url: "https://noir.example/blog/seo-local/",
      publisher: { "@id": "https://noir.example/#organization" },
    });
  });

  it("numbers the breadcrumb trail from the home page", () => {
    const trail = breadcrumbJsonLd(siteUrl, [
      { name: "Início", path: "" },
      { name: "Blog", path: "blog" },
    ]);

    expect(trail["itemListElement"]).toEqual([
      { "@type": "ListItem", position: 1, name: "Início", item: "https://noir.example/" },
      { "@type": "ListItem", position: 2, name: "Blog", item: "https://noir.example/blog/" },
    ]);
  });

  it("escapes text that could close the script tag", () => {
    const serialized = serializeJsonLd({ name: "</script><script>alert(1)</script>" });

    expect(serialized).not.toContain("<");
    expect(JSON.parse(serialized)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});
