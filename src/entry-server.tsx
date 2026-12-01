/**
 * Build-time prerendering entry (run by scripts/prerender.mjs after `vite build`).
 * Renders crawlable HTML for the pages below so they work without JavaScript and
 * carry their own title, description, canonical URL and social metadata.
 */
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router-dom";
import { routes } from "./routes";
import AppToaster from "./components/AppToaster";
import { articles } from "./lib/articles";
import {
  DEFAULT_IMAGE,
  SITE_URL,
  absoluteUrl,
  articleMeta,
  articlesIndexMeta,
  notFoundMeta,
  servicesMeta,
  type PageMeta,
} from "./lib/seo";

export type PrerenderPage = { url: string; file: string; meta: PageMeta };

/** Belt and braces: even a build made with drafts included never publishes them. */
const published = articles.filter((a) => a.status === "published");

/** Every statically generated file. Drafts are never in a production build. */
export function pagesToPrerender(): PrerenderPage[] {
  const pages: PrerenderPage[] = [{ url: "/services", file: "services.html", meta: servicesMeta }];
  if (published.length > 0) {
    pages.push({ url: "/articles", file: "articles.html", meta: articlesIndexMeta });
    for (const article of published) {
      pages.push({ url: `/articles/${article.slug}`, file: `articles/${article.slug}.html`, meta: articleMeta(article) });
    }
  }
  // Served by Vercel with a real 404 status for any unknown path
  pages.push({ url: "/404", file: "404.html", meta: notFoundMeta });
  return pages;
}

export async function render(url: string) {
  const handler = createStaticHandler(routes);
  const context = await handler.query(new Request(new URL(url, SITE_URL)));
  if (context instanceof Response) throw new Error(`Unexpected redirect while prerendering ${url}`);
  const router = createStaticRouter(handler.dataRoutes, context);
  return renderToString(
    <StrictMode>
      <StaticRouterProvider router={router} context={context} hydrate={false} />
      <AppToaster />
    </StrictMode>,
  );
}

/* ------------------------------------------------------------------ */
/* Head tags                                                           */
/* ------------------------------------------------------------------ */

const attr = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function replaceTag(html: string, pattern: RegExp, replacement: string) {
  if (!pattern.test(html)) throw new Error(`Prerender: index.html is missing a tag matching ${pattern}`);
  return html.replace(pattern, replacement);
}

const metaTag = (kind: "name" | "property", key: string) =>
  new RegExp(`<meta ${kind}="${key.replace(/[.:]/g, "\\$&")}" content="[^"]*"\\s*/?>`);

/** Rewrites index.html's head for one page. Fails loudly if the template changes shape. */
export function applyHead(template: string, meta: PageMeta) {
  const url = absoluteUrl(meta.path);
  const image = meta.image ?? DEFAULT_IMAGE;
  const set = (kind: "name" | "property", key: string, value: string) => {
    html = replaceTag(html, metaTag(kind, key), `<meta ${kind}="${key}" content="${attr(value)}" />`);
  };

  let html = replaceTag(template, /<title>[^<]*<\/title>/, `<title>${attr(meta.title)}</title>`);
  html = replaceTag(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${attr(url)}" />`);
  set("name", "description", meta.description);
  set("name", "robots", meta.robots ?? "index, follow");
  set("property", "og:type", meta.type ?? "website");
  set("property", "og:url", url);
  set("property", "og:title", meta.title);
  set("property", "og:description", meta.description);
  set("property", "og:image", image);
  set("name", "twitter:title", meta.title);
  set("name", "twitter:description", meta.description);
  set("name", "twitter:image", image);
  if (meta.imageAlt) set("property", "og:image:alt", meta.imageAlt);
  if (meta.image) {
    // Custom covers may not be 1200×630, so drop the default image's dimensions
    html = html.replace(/\s*<meta property="og:image:(width|height)" content="[^"]*"\s*\/?>/g, "");
  }

  if (meta.article) {
    const extra = [
      `<meta property="article:published_time" content="${attr(meta.article.publishedAt)}" />`,
      `<meta property="article:modified_time" content="${attr(meta.article.modifiedAt)}" />`,
      `<meta property="article:section" content="${attr(meta.article.section)}" />`,
      `<meta property="article:author" content="${attr(SITE_URL + "/")}" />`,
    ];
    html = html.replace("</head>", `    ${extra.join("\n    ")}\n  </head>`);
  }
  return html;
}

/* ------------------------------------------------------------------ */
/* Sitemap                                                             */
/* ------------------------------------------------------------------ */

/** Homepage, Services, and (when any are published) the articles. */
export function buildSitemap() {
  const entries: { path: string; lastmod?: string; priority: string }[] = [
    { path: "/", priority: "1.0" },
    { path: "/services", priority: "0.8" },
  ];
  if (published.length > 0) {
    const newest = published.map((a) => a.modifiedAt).sort()[published.length - 1];
    entries.push({ path: "/articles", lastmod: newest, priority: "0.7" });
    for (const a of published) entries.push({ path: `/articles/${a.slug}`, lastmod: a.modifiedAt, priority: "0.6" });
  }
  const urls = entries
    .map(
      (e) =>
        `  <url>\n    <loc>${absoluteUrl(e.path)}</loc>\n` +
        (e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>\n` : "") +
        `    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
