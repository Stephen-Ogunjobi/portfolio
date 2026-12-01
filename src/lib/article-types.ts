export type ArticleStatus = "draft" | "published";

/** Metadata from an article's frontmatter (validated at build time). */
export type ArticleMeta = {
  /** URL slug; must match the Markdown file name. */
  slug: string;
  title: string;
  /** Meta description for search results (≤ 160 characters). */
  description: string;
  /** Short summary shown on article cards. */
  excerpt: string;
  category: string;
  status: ArticleStatus;
  /** ISO date (YYYY-MM-DD). */
  publishedAt: string;
  /** ISO date of the last change; used for the sitemap and structured data. */
  modifiedAt: string;
  /** Shows "Updated <modifiedAt>" on the page. Only set for material revisions. */
  revised: boolean;
  /** Shown as the large card at the top of the listing. */
  featured: boolean;
  /** Path under /public, e.g. /articles/covers/payments.jpg */
  coverImage?: string;
  coverAlt?: string;
  /** Slugs of genuinely related articles (comma-separated in frontmatter). */
  related: string[];
  /** Minutes; calculated from the word count unless set in frontmatter. */
  readingTime: number;
};

/** A parsed article with its body already rendered to safe HTML. */
export type Article = ArticleMeta & { html: string };
