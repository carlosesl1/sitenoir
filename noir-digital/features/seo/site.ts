import { contactEmail, socialLinks } from "@/data/content";
import type { BlogPostSummary } from "@/features/blog/post-types";

export const SITE_NAME = "NOIR DIGITAL";
export const DEFAULT_SITE_URL = "https://noirdigital.com.br";
export const siteTitle = "NOIR DIGITAL | Sites, design e tecnologia para empresas crescerem";
export const siteDescription =
  "A NOIR Digital une posicionamento, design e tecnologia: sites, presença no Google, identidade visual, vídeo e IA para sua empresa ser encontrada e escolhida.";

const SITE_LOGO_PATH = "stickers/noir-face.png";

export type JsonLd = Readonly<Record<string, unknown>>;

export type BreadcrumbItem = {
  readonly name: string;
  /** Path relative to the site root, without a leading slash. Empty for the home page. */
  readonly path: string;
};

export function resolveSiteUrl(value: string | undefined): URL | undefined {
  if (!value || !URL.canParse(value)) {
    return undefined;
  }

  const url = new URL(value);
  if (url.protocol !== "https:" || url.username !== "" || url.password !== "") {
    return undefined;
  }

  url.search = "";
  url.hash = "";
  if (!url.pathname.endsWith("/")) {
    url.pathname = `${url.pathname}/`;
  }

  return url;
}

/** Absolute URL of a page, with the trailing slash the static export serves. */
export function pageUrl(siteUrl: URL, path: string): string {
  const trimmed = path.replace(/^\/+|\/+$/g, "");
  return new URL(trimmed === "" ? "" : `${trimmed}/`, siteUrl).href;
}

/** Absolute URL of a file in `public/`. */
export function assetUrl(siteUrl: URL, path: string): string {
  return new URL(path.replace(/^\/+/, ""), siteUrl).href;
}

function organizationId(siteUrl: URL): string {
  return `${siteUrl.href}#organization`;
}

export function organizationJsonLd(siteUrl: URL): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId(siteUrl),
    name: SITE_NAME,
    url: siteUrl.href,
    logo: assetUrl(siteUrl, SITE_LOGO_PATH),
    description: siteDescription,
    email: contactEmail,
    sameAs: socialLinks.map(({ href }) => href),
  };
}

export function websiteJsonLd(siteUrl: URL): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl.href}#website`,
    name: SITE_NAME,
    url: siteUrl.href,
    inLanguage: "pt-BR",
    publisher: { "@id": organizationId(siteUrl) },
  };
}

export function breadcrumbJsonLd(siteUrl: URL, items: readonly BreadcrumbItem[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: pageUrl(siteUrl, path),
    })),
  };
}

export function blogPostingJsonLd(siteUrl: URL, post: BlogPostSummary): JsonLd {
  const url = pageUrl(siteUrl, `blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: [assetUrl(siteUrl, post.image.src)],
    datePublished: post.date,
    dateModified: post.date,
    articleSection: post.category,
    inLanguage: "pt-BR",
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@id": organizationId(siteUrl) },
    publisher: { "@id": organizationId(siteUrl) },
  };
}

/** Serializes structured data for an inline script, so that text can never close the tag. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}
