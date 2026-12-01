import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import ArticleBody from "../components/ArticleBody";
import ArticleCard from "../components/ArticleCard";
import NotFound from "./NotFound";
import type { Article } from "../lib/article-types";
import { formatDate, getArticle, relatedArticles } from "../lib/articles";
import { usePageMeta } from "../lib/hooks";
import { AUTHOR, articleJsonLd, articleMeta } from "../lib/seo";

/** JSON-LD is serialised with "<" escaped so it can never close the script tag. */
function StructuredData({ article }: { article: Article }) {
  const json = JSON.stringify(articleJsonLd(article)).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}

function ArticleView({ article }: { article: Article }) {
  usePageMeta(articleMeta(article));
  const related = relatedArticles(article);

  return (
    <div className="relative pb-24 pt-28 sm:pb-32 sm:pt-36">
      <div className="beam pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-80" />

      <article className="relative mx-auto max-w-3xl px-5 sm:px-8">
        <StructuredData article={article} />
        <header>
          <Link
            to="/articles"
            className="group inline-flex items-center gap-1.5 text-sm text-subtle transition-colors hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" aria-hidden="true" />
            All articles
          </Link>

          <p className="mt-10 flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-[0.15em] text-subtle">
            {article.status === "draft" && (
              <span className="rounded-full border border-accent/40 px-2 py-0.5 text-[10px] text-accent">
                Draft — not public
              </span>
            )}
            {article.category}
          </p>
          <h1 className="mt-4 pb-1 font-display text-[2.5rem] leading-[1.02] tracking-[-0.015em] text-gradient sm:text-[3.5rem]">
            {article.title}
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted">{article.excerpt}</p>

          <p className="mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 border-y border-line py-4 text-sm text-subtle">
            <span>
              By <span className="text-fg">{AUTHOR}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Published <time dateTime={article.publishedAt}>{formatDate(article.publishedAt)}</time>
            </span>
            {article.revised && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Updated <time dateTime={article.modifiedAt}>{formatDate(article.modifiedAt)}</time>
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>{article.readingTime} min read</span>
          </p>
        </header>

        {article.coverImage && (
          <img
            src={article.coverImage}
            alt={article.coverAlt}
            className="mt-10 w-full rounded-2xl border border-line"
            loading="eager"
          />
        )}

        <div className="mt-10">
          <ArticleBody html={article.html} slug={article.slug} />
        </div>

        <footer className="mt-16 rounded-2xl border border-line bg-white/[0.02] px-6 py-5 text-[15px] leading-relaxed text-muted">
          Working on something similar? See how I help teams on the{" "}
          <Link to="/services" className="text-fg underline decoration-line-strong underline-offset-4 hover:text-white">
            services page
          </Link>
          , or{" "}
          <Link
            to="/#contact"
            state={{ articleSlug: article.slug }}
            className="text-fg underline decoration-line-strong underline-offset-4 hover:text-white"
          >
            get in touch
          </Link>
          .
        </footer>
      </article>

      {related.length > 0 && (
        <aside aria-labelledby="related-heading" className="relative mx-auto mt-20 max-w-6xl px-5 sm:px-8">
          <h2
            id="related-heading"
            className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-subtle"
          >
            <span className="h-px w-6 bg-line-strong" />
            Related articles
          </h2>
          <ul className="mt-8 grid gap-6 sm:gap-8 md:grid-cols-2">
            {related.map((a) => (
              <li key={a.slug}>
                <ArticleCard article={a} headingLevel="h3" />
              </li>
            ))}
          </ul>
        </aside>
      )}
    </div>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const article = getArticle(slug);
  return article ? <ArticleView key={article.slug} article={article} /> : <NotFound />;
}
