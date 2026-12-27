"use client";

import { BlogCover } from "@/components/blog/BlogCover";
import { type BlogPostSummary, formatBlogDate } from "@/features/blog/post-types";
import { useLanguage } from "@/features/i18n/LanguageProvider";

import styles from "./Blog.module.css";

export function BlogCard({
  featured = false,
  post,
  priority = false,
}: {
  /** The lead post of a list: wider, with the image beside the text. */
  readonly featured?: boolean;
  readonly post: BlogPostSummary;
  readonly priority?: boolean;
}) {
  const { t } = useLanguage();
  return (
    <a
      className={styles["card"]}
      data-featured={featured ? "true" : undefined}
      href={`/blog/${post.slug}`}
    >
      <span className={styles["cardMedia"]}>
        <BlogCover image={post.image} priority={priority} />
      </span>
      <span className={styles["cardCopy"]}>
        <span className={styles["cardMeta"]}>
          <span>{t(post.category)}</span>
          <span>{formatBlogDate(post.date)}</span>
        </span>
        <span className={styles["cardTitle"]}>{post.title}</span>
        <span className={styles["cardDescription"]}>{post.description}</span>
        <span className={styles["cardAside"]}>
          <span>
            {post.readingMinutes} {t("min de leitura")}
          </span>
          <span aria-hidden="true">↗</span>
        </span>
      </span>
    </a>
  );
}
