import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ARTICLES_DIR, loadArticles, parseArticle, parseFrontmatter, renderMarkdown } from "./articles";

const article = (front: Record<string, string>, body = "Some body text.") =>
  `---\n${Object.entries({
    slug: "sample-post",
    title: "Sample post",
    description: "A short description.",
    excerpt: "A short excerpt.",
    category: "Testing",
    status: "published",
    publishedAt: "2026-12-01",
    modifiedAt: "2026-12-01",
    ...front,
  })
    .map(([k, v]) => `${k}: ${v}`)
    .join("\n")}\n---\n\n${body}\n`;

function tempDir(files: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), "articles-"));
  for (const [name, content] of Object.entries(files)) writeFileSync(join(dir, name), content);
  return dir;
}

describe("frontmatter", () => {
  it("parses strings, quoted strings, booleans and numbers", () => {
    const { data, body } = parseFrontmatter('---\na: hello\nb: "quoted: value"\nc: true\nd: 7\n---\nBody');
    expect(data).toEqual({ a: "hello", b: "quoted: value", c: true, d: 7 });
    expect(body).toBe("Body");
  });

  it("rejects a file without frontmatter", () => {
    expect(() => parseFrontmatter("# Just markdown")).toThrow(/frontmatter/);
  });
});

describe("validation", () => {
  it("requires the slug to match the file name", () => {
    expect(() => parseArticle(article({}), "other-name")).toThrow(/match the file name/);
  });

  it("rejects unknown keys, bad dates and long descriptions", () => {
    expect(() => parseArticle(article({ autor: "x" }), "sample-post")).toThrow(/unknown frontmatter key/);
    expect(() => parseArticle(article({ publishedAt: "2026-02-30" }), "sample-post")).toThrow(/real YYYY-MM-DD/);
    expect(() => parseArticle(article({ description: "x".repeat(161) }), "sample-post")).toThrow(/160/);
    expect(() => parseArticle(article({ modifiedAt: "2026-11-01" }), "sample-post")).toThrow(/before publishedAt/);
  });

  it("calculates reading time from the prose, not code", () => {
    const words = Array.from({ length: 450 }, () => "word").join(" ");
    expect(parseArticle(article({}, words), "sample-post").readingTime).toBe(2);
  });
});

describe("markdown rendering", () => {
  it("escapes raw HTML instead of rendering it", () => {
    const { html } = renderMarkdown('Hello <script>alert("x")</script> <img src=x onerror=alert(1)>');
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;script&gt;");
  });

  it("refuses javascript: links and images without alt text", () => {
    expect(() => renderMarkdown("[click](javascript:alert(1))")).toThrow(/unsupported link/);
    expect(() => renderMarkdown("![](/a.png)")).toThrow(/alt text/);
  });

  it("reserves h1 for the page title and gives headings stable ids", () => {
    expect(() => renderMarkdown("# Title")).toThrow(/reserved/);
    const { html } = renderMarkdown("## Safe retries\n\n## Safe retries");
    expect(html).toContain('<h2 id="safe-retries">');
    expect(html).toContain('<h2 id="safe-retries-1">');
  });

  it("opens external links in a new tab and escapes code", () => {
    const { html } = renderMarkdown("[ext](https://example.com) and\n\n```ts\nconst a = 1 < 2;\n```");
    expect(html).toContain('target="_blank" rel="noopener noreferrer"');
    expect(html).toContain("1 &lt; 2");
  });
});

describe("loading", () => {
  it("excludes drafts unless asked to include them", () => {
    const dir = tempDir({
      "live-post.md": article({ slug: "live-post" }),
      "draft-post.md": article({ slug: "draft-post", status: "draft" }),
    });
    expect(loadArticles({ includeDrafts: false, dir }).map((a) => a.slug)).toEqual(["live-post"]);
    expect(loadArticles({ includeDrafts: true, dir })).toHaveLength(2);
  });

  it("fails the build when a published article links to a draft", () => {
    const dir = tempDir({
      "live-post.md": article({ slug: "live-post" }, "See [the draft](/articles/draft-post)."),
      "draft-post.md": article({ slug: "draft-post", status: "draft" }),
    });
    expect(() => loadArticles({ includeDrafts: false, dir })).toThrow(/still a draft/);
  });

  it("validates every article in the repository", () => {
    expect(() => loadArticles({ includeDrafts: true, dir: ARTICLES_DIR })).not.toThrow();
  });
});
