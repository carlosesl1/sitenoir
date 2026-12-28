import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { BlogArticle } from "@/components/blog/BlogArticle";
import { SiteHeader } from "@/components/header/SiteHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { getAllBlogPosts, getBlogPost, toBlogPostSummary } from "@/features/blog/posts";
import { PrincipleSceneProvider } from "@/features/principles/PrincipleSceneProvider";
import { ScrollProvider } from "@/features/scroll/ScrollProvider";
import {
  blogPostingJsonLd,
  breadcrumbJsonLd,
  DEFAULT_SITE_URL,
  resolveSiteUrl,
  SITE_NAME,
} from "@/features/seo/site";

type BlogPostPageProps = {
  readonly params: Promise<{ readonly slug: string }>;
};

const RELATED_POSTS = 2;
// Covers are exported at this size (see features/blog/README.md).
const BLOG_COVER_WIDTH = 1600;
const BLOG_COVER_HEIGHT = 900;
const siteUrl = resolveSiteUrl(process.env["NEXT_PUBLIC_SITE_URL"] ?? DEFAULT_SITE_URL);

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllBlogPosts().map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};

  const title = `${post.title} | Blog | NOIR DIGITAL`;
  const image = {
    url: post.image.src,
    width: BLOG_COVER_WIDTH,
    height: BLOG_COVER_HEIGHT,
    alt: post.image.alt,
  };
  return {
    title,
    description: post.description,
    alternates: {
      canonical: `/blog/${post.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/blog/${post.slug}`,
      siteName: SITE_NAME,
      locale: "pt_BR",
      title,
      description: post.description,
      publishedTime: post.date,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: post.description,
      images: [image],
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const posts = getAllBlogPosts();
  const post = posts.find((candidate) => candidate.slug === slug);
  if (!post) notFound();

  const others = posts.filter((candidate) => candidate.slug !== post.slug);
  const related = [
    ...others.filter((candidate) => candidate.category === post.category),
    ...others.filter((candidate) => candidate.category !== post.category),
  ]
    .slice(0, RELATED_POSTS)
    .map(toBlogPostSummary);

  return (
    <ScrollProvider>
      <PrincipleSceneProvider>
        <SiteHeader sectionLinksBase="/" />
        {siteUrl === undefined ? null : (
          <>
            <JsonLd id="post-data" data={blogPostingJsonLd(siteUrl, post)} />
            <JsonLd
              id="breadcrumb-data"
              data={breadcrumbJsonLd(siteUrl, [
                { name: "Início", path: "" },
                { name: "Blog", path: "blog" },
                { name: post.title, path: `blog/${post.slug}` },
              ])}
            />
          </>
        )}
        <main id="main-content">
          <BlogArticle post={post} related={related} />
        </main>
      </PrincipleSceneProvider>
    </ScrollProvider>
  );
}
