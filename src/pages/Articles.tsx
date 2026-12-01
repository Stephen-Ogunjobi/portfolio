import Reveal from "../components/Reveal";
import ArticleCard from "../components/ArticleCard";
import { articles } from "../lib/articles";
import { usePageMeta } from "../lib/hooks";
import { articlesIndexMeta } from "../lib/seo";

export default function Articles() {
  usePageMeta(articlesIndexMeta);

  const featured = articles.find((a) => a.featured);
  const rest = articles.filter((a) => a !== featured);

  return (
    <>
      <section className="relative pb-14 pt-32 sm:pb-16 sm:pt-40">
        <div className="beam pointer-events-none absolute inset-x-0 top-0 h-[620px]" />
        <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
          <Reveal>
            <h1 className="pb-2 font-display text-[3.25rem] leading-[0.95] tracking-[-0.015em] text-gradient sm:text-[4.25rem] lg:text-[4.75rem]">
              Articles
            </h1>
          </Reveal>
          <Reveal delay={100}>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              Practical writing about software architecture, backend systems, product engineering and building
              reliable applications.
            </p>
          </Reveal>
        </div>
      </section>

      <section aria-label="All articles" className="relative pb-24 sm:pb-32">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {articles.length === 0 ? (
            <p className="rounded-2xl border border-line px-6 py-10 text-center text-muted">
              New articles are on the way.
            </p>
          ) : (
            <>
              {featured && (
                <Reveal className="mb-6 sm:mb-8">
                  <ArticleCard article={featured} featured />
                </Reveal>
              )}
              {rest.length > 0 && (
                <ul className="grid gap-6 sm:gap-8 md:grid-cols-2">
                  {rest.map((article, i) => (
                    <li key={article.slug}>
                      <Reveal delay={(i % 2) * 100} className="h-full">
                        <ArticleCard article={article} />
                      </Reveal>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
