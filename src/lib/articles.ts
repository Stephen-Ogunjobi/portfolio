import { articles as generated } from "virtual:articles";
import type { Article } from "./article-types";

/**
 * Articles available in this build, newest first. Production builds only contain
 * published articles; the dev server also includes drafts so they can be reviewed.
 */
export const articles: Article[] = generated;

export const hasArticles = articles.length > 0;

export function getArticle(slug: string | undefined) {
  return articles.find((a) => a.slug === slug);
}

/**
 * Genuinely related articles: those listed in the article's `related` frontmatter
 * first, then others in the same category. Never pads with unrelated articles.
 */
export function relatedArticles(article: Article, limit = 2) {
  const explicit = article.related.map((slug) => getArticle(slug)).filter((a): a is Article => !!a);
  const sameCategory = articles.filter(
    (a) => a.slug !== article.slug && a.category === article.category && !article.related.includes(a.slug),
  );
  return [...explicit, ...sameCategory].slice(0, limit);
}

/** "1 December 2026" — formatted in UTC so server and browser output match. */
export function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
