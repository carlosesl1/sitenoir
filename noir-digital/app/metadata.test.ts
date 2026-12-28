import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { caseStudies } from "@/data/case-studies";
import { systems } from "@/data/systems";
import { getAllBlogPosts } from "@/features/blog/posts";

const robotsPath = resolve(process.cwd(), "public", "robots.txt");

async function loadLayout(siteUrl: string) {
  vi.resetModules();
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", siteUrl);
  return import("@/app/layout");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

// Each test re-imports the whole layout, which outgrows the default 5s on a busy machine.
describe("production metadata", { timeout: 20_000 }, () => {
  it("preserves approved copy, local icons, and the black theme color", async () => {
    // Given
    const { metadata, viewport } = await loadLayout("");

    // When
    const publicMetadata = { metadata, viewport };

    // Then
    expect(publicMetadata.metadata.title).toBe(
      "NOIR DIGITAL | Sites, design e tecnologia para empresas crescerem",
    );
    expect(publicMetadata.metadata.description).toContain("posicionamento, design e tecnologia");
    expect(publicMetadata.metadata.icons).toEqual({
      icon: [{ url: "/stickers/noir-face.png", type: "image/png" }],
      apple: [{ url: "/stickers/noir-face.png", type: "image/png" }],
    });
    expect(publicMetadata.viewport).toMatchObject({
      width: "device-width",
      initialScale: 1,
      colorScheme: "dark",
      themeColor: "#030303",
    });
  });

  it.each([
    "",
    "http://noir.example",
    "not a url",
    "https://user:secret@noir.example",
  ])("omits canonical and Open Graph URLs for invalid public site URL %j", async (siteUrl) => {
    // Given
    const { metadata } = await loadLayout(siteUrl);

    // When
    const serializedMetadata = JSON.stringify(metadata);

    // Then
    expect(metadata.metadataBase).toBeUndefined();
    expect(metadata.alternates).toBeUndefined();
    expect(metadata.openGraph).toBeUndefined();
    if (siteUrl !== "") {
      expect(serializedMetadata).not.toContain(siteUrl);
    }
  });

  it("emits absolute canonical and Open Graph URLs for a valid HTTPS site URL", async () => {
    // Given
    const { metadata } = await loadLayout("https://noir.example/studio?draft=1#preview");

    // When
    const serializedMetadata = JSON.stringify(metadata);

    // Then
    expect(metadata.metadataBase?.toString()).toBe("https://noir.example/studio/");
    expect(metadata.openGraph?.siteName).toBe("NOIR DIGITAL");
    expect(serializedMetadata).toContain("https://noir.example/studio/");
    expect(serializedMetadata).not.toContain("draft=1");
    expect(serializedMetadata).not.toContain("preview");
  });
});

describe("search engine discovery", () => {
  it("allows crawlers without advertising an unknown deployment URL", async () => {
    // Given
    const expectedRules = "User-agent: *\nAllow: /\n";

    // When
    const rules = await readFile(robotsPath, "utf8");

    // Then
    expect(rules.replaceAll("\r\n", "\n")).toBe(expectedRules);
    expect(rules).not.toContain("Sitemap:");
  });

  it("returns no sitemap entry until a valid HTTPS deployment URL is configured", async () => {
    // Given
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://localhost:3000");
    const { default: sitemap } = await import("@/app/sitemap");

    // When
    const entries = sitemap();

    // Then
    expect(entries).toEqual([]);
  });

  it("returns the canonical public pages for a valid HTTPS deployment URL", async () => {
    // Given
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://noir.example/studio");
    const { default: sitemap } = await import("@/app/sitemap");

    // When
    const entries = sitemap();

    // Then
    expect(entries).toEqual([
      {
        url: "https://noir.example/studio/",
        changeFrequency: "yearly",
        priority: 1,
      },
      {
        url: "https://noir.example/studio/services/",
        changeFrequency: "monthly",
        priority: 0.8,
      },
      {
        url: "https://noir.example/studio/contato/",
        changeFrequency: "yearly",
        priority: 0.6,
      },
      {
        url: "https://noir.example/studio/privacidade/",
        changeFrequency: "yearly",
        priority: 0.3,
      },
      {
        url: "https://noir.example/studio/termos/",
        changeFrequency: "yearly",
        priority: 0.3,
      },
      ...caseStudies.map(({ slug }) => ({
        url: `https://noir.example/studio/services/${slug}/`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      {
        url: "https://noir.example/studio/sistemas/",
        changeFrequency: "monthly",
        priority: 0.8,
      },
      ...systems.map(({ slug }) => ({
        url: `https://noir.example/studio/sistemas/${slug}/`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      {
        url: "https://noir.example/studio/blog/",
        changeFrequency: "weekly",
        priority: 0.7,
      },
      ...getAllBlogPosts().map(({ date, slug }) => ({
        url: `https://noir.example/studio/blog/${slug}/`,
        lastModified: date,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
    ]);
  });
});
