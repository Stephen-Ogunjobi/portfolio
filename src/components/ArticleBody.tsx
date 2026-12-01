import type { MouseEvent } from "react";
import { useNavigate } from "react-router-dom";

/**
 * Renders an article's HTML. The HTML is produced at build time from Markdown in
 * this repository by build/articles.ts, which escapes raw HTML and only allows
 * safe link/image URLs — it never contains user-submitted content.
 *
 * Site-relative links are handled by the router so they don't reload the page;
 * links into the contact form carry the article slug for lead attribution.
 */
export default function ArticleBody({ html, slug }: { html: string; slug: string }) {
  const navigate = useNavigate();

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as HTMLElement).closest("a");
    const href = link?.getAttribute("href");
    if (!link || !href || !href.startsWith("/") || href.startsWith("//") || link.target) return;
    e.preventDefault();
    navigate(href, { state: { articleSlug: slug } });
  };

  // Delegated click handling only; the links themselves stay native and keyboard-operable.
  return <div className="article-body" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />;
}
