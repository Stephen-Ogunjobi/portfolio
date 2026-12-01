/**
 * Build-time article pipeline.
 *
 * Articles live in /content/articles/<slug>.md with a small frontmatter block.
 * They are parsed, validated and rendered to HTML here (at build time, in Node),
 * then exposed to the app as the `virtual:articles` module. The browser never
 * receives Markdown or the Markdown parser, and raw HTML in Markdown is escaped.
 *
 * Drafts are only included when running the dev server (or with
 * ARTICLES_INCLUDE_DRAFTS=1), so they never reach a production build.
 */
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Marked, type Tokens } from "marked";
import type { Plugin } from "vite";
import type { Article, ArticleMeta } from "../src/lib/article-types";

export const ARTICLES_DIR = fileURLToPath(new URL("../content/articles", import.meta.url));

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const WORDS_PER_MINUTE = 225;

export class ArticleError extends Error {}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* ------------------------------------------------------------------ */
/* Frontmatter                                                         */
/* ------------------------------------------------------------------ */

type Frontmatter = Record<string, string | boolean | number>;

/**
 * Parses a deliberately small frontmatter format: one `key: value` per line.
 * Values may be quoted; true/false become booleans and bare integers numbers.
 */
export function parseFrontmatter(source: string): { data: Frontmatter; body: string } {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) throw new ArticleError("Missing frontmatter block (--- ... ---) at the top of the file");

  const data: Frontmatter = {};
  for (const [i, raw] of match[1].split(/\r?\n/).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const sep = line.indexOf(":");
    if (sep === -1) throw new ArticleError(`Frontmatter line ${i + 1} is not "key: value": ${line}`);
    const key = line.slice(0, sep).trim();
    let value = line.slice(sep + 1).trim();
    if (key in data) throw new ArticleError(`Duplicate frontmatter key "${key}"`);

    const quoted = value.match(/^(["'])([\s\S]*)\1$/);
    if (quoted) {
      data[key] = quoted[2];
    } else if (value === "true" || value === "false") {
      data[key] = value === "true";
    } else if (/^\d+$/.test(value)) {
      data[key] = Number(value);
    } else {
      value = value.replace(/\s+#.*$/, ""); // trailing comment
      data[key] = value;
    }
  }
  return { data, body: match[2] };
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

const KNOWN_KEYS = new Set([
  "slug",
  "title",
  "description",
  "excerpt",
  "category",
  "status",
  "publishedAt",
  "modifiedAt",
  "revised",
  "featured",
  "coverImage",
  "coverAlt",
  "readingTime",
  "related",
]);

function isRealDate(value: string) {
  if (!DATE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(value);
}

/** Validates frontmatter and returns typed metadata (without reading time). */
export function validateMeta(data: Frontmatter, fileSlug: string): Omit<ArticleMeta, "readingTime"> & {
  readingTime?: number;
} {
  const fail = (msg: string): never => {
    throw new ArticleError(`${fileSlug}.md: ${msg}`);
  };
  for (const key of Object.keys(data)) if (!KNOWN_KEYS.has(key)) fail(`unknown frontmatter key "${key}"`);

  const str = (key: string, required = true) => {
    const v = data[key];
    if (v === undefined) return required ? fail(`"${key}" is required`) : undefined;
    if (typeof v !== "string" || !v.trim()) return fail(`"${key}" must be a non-empty string`);
    return v.trim();
  };
  const bool = (key: string) => {
    const v = data[key];
    if (v === undefined) return false;
    if (typeof v !== "boolean") return fail(`"${key}" must be true or false`);
    return v;
  };

  const slug = str("slug")!;
  if (!SLUG.test(slug)) fail(`slug "${slug}" must be lowercase words separated by hyphens`);
  if (slug !== fileSlug) fail(`slug "${slug}" must match the file name`);

  const status = str("status")!;
  if (status !== "draft" && status !== "published") fail(`status must be "draft" or "published"`);

  const publishedAt = str("publishedAt")!;
  const modifiedAt = str("modifiedAt")!;
  if (!isRealDate(publishedAt)) fail(`publishedAt "${publishedAt}" must be a real YYYY-MM-DD date`);
  if (!isRealDate(modifiedAt)) fail(`modifiedAt "${modifiedAt}" must be a real YYYY-MM-DD date`);
  if (modifiedAt < publishedAt) fail("modifiedAt cannot be before publishedAt");

  const description = str("description")!;
  if (description.length > 160) fail(`description is ${description.length} characters; keep it to 160 or fewer`);

  const coverImage = str("coverImage", false);
  const coverAlt = str("coverAlt", false);
  if (coverImage && !coverAlt) fail("coverImage needs coverAlt (describe the image)");
  if (coverImage && !/^\/[^\s]+$/.test(coverImage)) fail("coverImage must be a site path such as /articles/cover.jpg");

  const readingTime = data.readingTime;
  if (readingTime !== undefined && (typeof readingTime !== "number" || readingTime < 1)) {
    fail("readingTime must be a whole number of minutes");
  }

  const related = (str("related", false) ?? "")
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);
  for (const r of related) if (!SLUG.test(r) || r === slug) fail(`related entry "${r}" is not another article's slug`);

  const revised = bool("revised");
  if (revised && modifiedAt === publishedAt) fail("revised is true but modifiedAt equals publishedAt");

  return {
    slug,
    title: str("title")!,
    description,
    excerpt: str("excerpt")!,
    category: str("category")!,
    status: status as ArticleMeta["status"],
    publishedAt,
    modifiedAt,
    revised,
    featured: bool("featured"),
    related,
    ...(coverImage ? { coverImage, coverAlt } : {}),
    ...(typeof readingTime === "number" ? { readingTime } : {}),
  };
}

/* ------------------------------------------------------------------ */
/* Markdown → safe HTML                                                */
/* ------------------------------------------------------------------ */

function isSafeUrl(href: string) {
  return /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href);
}

function slugifyHeading(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/<[^>]*>/g, "")
      .replace(/[`*_~[\]()]/g, "")
      .replace(/&[a-z]+;/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-") || "section"
  );
}

/**
 * Renders Markdown to HTML. Raw HTML is escaped (shown as text, never executed),
 * links must use http(s), mailto, site-relative or #hash URLs, headings start at
 * ## (the page title is the only <h1>) and every image needs alt text.
 */
export function renderMarkdown(markdown: string, context = "article"): { html: string; words: number } {
  const usedIds = new Map<string, number>();
  const fail = (msg: string): never => {
    throw new ArticleError(`${context}: ${msg}`);
  };

  const marked = new Marked({ gfm: true, async: false });
  marked.use({
    renderer: {
      html({ text }) {
        return escapeHtml(text);
      },
      heading({ tokens, depth, text }) {
        if (depth === 1) fail(`use "##" for sections; "#" is reserved for the article title ("${text}")`);
        const base = slugifyHeading(text);
        const count = usedIds.get(base) ?? 0;
        usedIds.set(base, count + 1);
        const id = count ? `${base}-${count}` : base;
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        if (!isSafeUrl(href)) fail(`unsupported link URL "${href}"`);
        const external = /^https?:\/\//i.test(href);
        const attrs = [
          `href="${escapeHtml(href)}"`,
          title ? `title="${escapeHtml(title)}"` : "",
          external ? 'target="_blank" rel="noopener noreferrer"' : "",
        ]
          .filter(Boolean)
          .join(" ");
        return `<a ${attrs}>${inner}</a>`;
      },
      image({ href, title, text }) {
        if (!text.trim()) fail(`image "${href}" needs alt text: ![description](${href})`);
        if (!/^(https:\/\/|\/(?!\/))/i.test(href)) fail(`unsupported image URL "${href}"`);
        const caption = title ? ` title="${escapeHtml(title)}"` : "";
        return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${caption} loading="lazy" decoding="async" />`;
      },
      code({ text, lang, escaped }: Tokens.Code) {
        const language = (lang ?? "").match(/^[\w+-]+/)?.[0];
        const body = escaped ? text : escapeHtml(text);
        const label = language ? ` data-language="${escapeHtml(language)}"` : "";
        const cls = language ? ` class="language-${escapeHtml(language)}"` : "";
        return `<pre${label}><code${cls}>${body}</code></pre>\n`;
      },
    },
  });

  const html = marked.parse(markdown) as string;
  const words = markdown
    .replace(/```[\s\S]*?```/g, " ") // don't count code towards reading time
    .split(/\s+/)
    .filter((w) => /[a-z0-9]/i.test(w)).length;
  return { html, words };
}

/** Parses, validates and renders one article file's contents. */
export function parseArticle(source: string, fileSlug: string): Article {
  const { data, body } = parseFrontmatter(source);
  const meta = validateMeta(data, fileSlug);
  if (!body.trim()) throw new ArticleError(`${fileSlug}.md: the article body is empty`);
  const { html, words } = renderMarkdown(body, `${fileSlug}.md`);
  return {
    ...meta,
    readingTime: meta.readingTime ?? Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
    html,
  };
}

/** Loads every article in the directory, newest first. */
export function loadArticles({ includeDrafts, dir = ARTICLES_DIR }: { includeDrafts: boolean; dir?: string }) {
  const all = readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => parseArticle(readFileSync(join(dir, f), "utf8"), f.replace(/\.md$/, "")));

  const slugs = new Set(all.map((a) => a.slug));
  for (const a of all) {
    for (const r of a.related) if (!slugs.has(r)) throw new ArticleError(`${a.slug}.md: related article "${r}" does not exist`);
  }

  const visible = all.filter((a) => includeDrafts || a.status === "published");
  // Drop links to articles that aren't in this build (e.g. a related draft)
  const available = new Set(visible.map((a) => a.slug));
  const articles = visible.map((a) => ({ ...a, related: a.related.filter((r) => available.has(r)) }));

  // Never ship a link to an article that isn't in this build
  for (const a of articles) {
    for (const [, target] of a.html.matchAll(/href="\/articles\/([^"#?]+)/g)) {
      if (!available.has(target)) {
        throw new ArticleError(
          `${a.slug}.md links to /articles/${target}, which ${slugs.has(target) ? "is still a draft" : "does not exist"}. ` +
            "Publish it first or remove the link.",
        );
      }
    }
  }
  return articles.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt) || a.title.localeCompare(b.title));
}

/* ------------------------------------------------------------------ */
/* Vite plugin                                                         */
/* ------------------------------------------------------------------ */

const VIRTUAL_ID = "virtual:articles";
const RESOLVED_ID = "\0" + VIRTUAL_ID;

export function articlesPlugin(): Plugin {
  let includeDrafts = false;
  return {
    name: "portfolio-articles",
    configResolved(config) {
      includeDrafts = config.command === "serve" || process.env.ARTICLES_INCLUDE_DRAFTS === "1";
    },
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      for (const f of readdirSync(ARTICLES_DIR)) this.addWatchFile(join(ARTICLES_DIR, f));
      const articles = loadArticles({ includeDrafts });
      return `export const articles = ${JSON.stringify(articles)};`;
    },
    configureServer(server) {
      server.watcher.add(ARTICLES_DIR);
      const reload = (file: string) => {
        if (!file.startsWith(ARTICLES_DIR)) return;
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", reload);
      server.watcher.on("change", reload);
      server.watcher.on("unlink", reload);
    },
  };
}
