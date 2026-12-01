import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { Article } from "../lib/article-types";
import { formatDate } from "../lib/articles";

/** Category · date · reading time, plus a badge for drafts (dev only). */
export function ArticleMetaLine({ article, className = "" }: { article: Article; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-subtle ${className}`}>
      {article.status === "draft" && (
        <span className="rounded-full border border-accent/40 px-2 py-0.5 text-[10px] uppercase tracking-[0.15em] text-accent">
          Draft
        </span>
      )}
      <span className="uppercase tracking-[0.15em]">{article.category}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
      <span aria-hidden="true">·</span>
      <span>{article.readingTime} min read</span>
    </p>
  );
}

/** Whole card links to the article (stretched title link, like the project cards). */
export default function ArticleCard({
  article,
  featured = false,
  headingLevel = "h2",
}: {
  article: Article;
  featured?: boolean;
  headingLevel?: "h2" | "h3";
}) {
  const Heading = headingLevel;
  return (
    <article
      className={`group relative flex h-full flex-col rounded-2xl border border-line transition-colors duration-300 hover:border-line-strong ${
        featured
          ? "bg-surface p-7 shadow-[inset_0_1px_0_rgb(255_255_255/0.05)] sm:p-10"
          : "bg-white/[0.02] p-6 hover:bg-white/[0.035] sm:p-7"
      }`}
    >
      <ArticleMetaLine article={article} />
      <Heading
        className={`mt-5 font-display leading-[1.05] tracking-[-0.01em] text-white ${
          featured ? "max-w-3xl text-4xl sm:text-5xl" : "text-[1.75rem] sm:text-3xl"
        }`}
      >
        <Link
          to={`/articles/${article.slug}`}
          className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-accent/60"
        >
          {article.title}
        </Link>
      </Heading>
      <p className={`mt-4 leading-relaxed text-muted ${featured ? "max-w-2xl text-lg" : "text-[15px]"}`}>
        {article.excerpt}
      </p>
      <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-fg transition-colors group-hover:text-white">
        Read article
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </article>
  );
}
