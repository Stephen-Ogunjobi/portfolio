/**
 * Runs after `vite build` and the SSR build (see package.json "build").
 * Writes static HTML for Services, Articles and the 404 page into dist/, plus
 * dist/sitemap.xml. Pages are hydrated by the normal client bundle.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const server = await import(pathToFileURL(join(root, "dist-ssr", "entry-server.js")).href);

const template = await readFile(join(dist, "index.html"), "utf8");
const mount = '<div id="root"></div>';
if (!template.includes(mount)) throw new Error(`Prerender: ${mount} not found in dist/index.html`);

const escapeAttr = (v) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

for (const page of server.pagesToPrerender()) {
  const body = await server.render(page.url);
  const html = server
    .applyHead(template, page.meta)
    .replace(mount, `<div id="root" data-prerendered="${escapeAttr(page.url)}">${body}</div>`);
  const out = join(dist, page.file);
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, html);
  console.log(`prerendered ${page.url} → dist/${page.file}`);
}

await writeFile(join(dist, "sitemap.xml"), server.buildSitemap());
console.log("wrote dist/sitemap.xml");
