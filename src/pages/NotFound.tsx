import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SectionLabel from "../components/SectionLabel";
import { usePageMeta } from "../lib/hooks";
import { notFoundMeta } from "../lib/seo";
import { buttonPrimary, buttonSecondary } from "../lib/styles";
import { hasArticles } from "../lib/articles";

export default function NotFound() {
  usePageMeta(notFoundMeta);

  return (
    <section className="relative flex min-h-[80vh] items-center pb-24 pt-32">
      <div className="beam pointer-events-none absolute inset-x-0 top-0 h-[560px]" />
      <div className="relative mx-auto w-full max-w-6xl px-5 sm:px-8">
        <SectionLabel as="p">404</SectionLabel>
        <h1 className="mt-6 pb-2 font-display text-[3rem] leading-[0.95] tracking-[-0.015em] text-gradient sm:text-[4.25rem]">
          Page not found
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">
          The page you're looking for doesn't exist or has moved.
        </p>
        <div className="mt-9 flex flex-wrap gap-3">
          <Link to="/" className={buttonPrimary}>
            Back to home
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          {hasArticles && (
            <Link to="/articles" className={buttonSecondary}>
              Read articles
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
