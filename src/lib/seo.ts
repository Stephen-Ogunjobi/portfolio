import type { Article } from "./article-types";

/** Canonical origin for every URL the site advertises. */
export const SITE_URL = "https://stephenogunjobi.xyz";
export const AUTHOR = "Stephen Ogunjobi";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

export type PageMeta = {
  title: string;
  description: string;
  /** Site-relative path, e.g. /articles/my-post */
  path: string;
  type?: "website" | "article";
  /** e.g. "noindex" for the 404 page */
  robots?: string;
  image?: string;
  imageAlt?: string;
  article?: { publishedAt: string; modifiedAt: string; section: string };
};

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).href;

export const servicesMeta: PageMeta = {
  title: "Software Engineering Services | Stephen Ogunjobi",
  description:
    "Web and mobile development, application improvement and stabilization, backend systems and integrations, and technical assessments for founders and teams.",
  path: "/services",
};

export const articlesIndexMeta: PageMeta = {
  title: "Articles | Stephen Ogunjobi",
  description:
    "Practical writing about software architecture, backend systems, product engineering and building reliable applications.",
  path: "/articles",
};

export const notFoundMeta: PageMeta = {
  title: "Page not found | Stephen Ogunjobi",
  description: "The page you're looking for doesn't exist or has moved.",
  path: "/404",
  robots: "noindex",
};

export function articleMeta(article: Article): PageMeta {
  return {
    title: `${article.title} | Stephen Ogunjobi`,
    description: article.description,
    path: `/articles/${article.slug}`,
    type: "article",
    image: article.coverImage ? absoluteUrl(article.coverImage) : undefined,
    imageAlt: article.coverImage ? article.coverAlt : undefined,
    robots: article.status === "draft" ? "noindex" : undefined,
    article: { publishedAt: article.publishedAt, modifiedAt: article.modifiedAt, section: article.category },
  };
}

/** BlogPosting structured data; every field mirrors what the page shows. */
export function articleJsonLd(article: Article) {
  const url = absoluteUrl(`/articles/${article.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    articleSection: article.category,
    datePublished: article.publishedAt,
    dateModified: article.modifiedAt,
    author: { "@type": "Person", name: AUTHOR, url: SITE_URL + "/" },
    publisher: { "@type": "Person", name: AUTHOR, url: SITE_URL + "/" },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    image: article.coverImage ? absoluteUrl(article.coverImage) : DEFAULT_IMAGE,
    inLanguage: "en",
  };
}
