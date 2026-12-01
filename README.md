# Portfolio

Built with React + TypeScript + Tailwind

## Analytics

Set `VITE_GA_MEASUREMENT_ID` in the deployment environment to the GA4 web
stream's `G-...` measurement ID. The numeric GA stream ID is not valid here.
Analytics remains disabled when the variable is absent or invalid, and the
contact form continues to work independently of Analytics.

GA4 Enhanced Measurement should have browser-history page changes enabled for
SPA navigation. The application sends the initial page view through the GA4
configuration call and does not manually duplicate route page views.

## Articles

Articles are Markdown files in `content/articles/<slug>.md`. No component changes
are needed to add one.

```md
---
slug: my-article-slug            # must match the file name
title: The Article Title
description: Search/meta description, 160 characters or fewer.
excerpt: One or two sentences shown on the article card.
category: Backend Systems
status: draft                    # draft | published
publishedAt: 2026-12-01
modifiedAt: 2026-12-01           # last change; used in the sitemap and structured data
revised: false                   # true shows "Updated <modifiedAt>" (material revisions only)
featured: false                  # large card at the top of /articles
related: other-article-slug      # optional, comma-separated slugs
coverImage: /articles/cover.jpg  # optional, file in /public; requires coverAlt
coverAlt: Description of the cover image
---

Article body in Markdown. Use `##` and `###` for headings (the title is the page's h1).
```

- `npm run dev` shows drafts (marked "Draft") so they can be reviewed at `/articles/<slug>`.
- Production builds exclude drafts entirely: they are not rendered, linked, bundled or listed
  in the sitemap. `ARTICLES_INCLUDE_DRAFTS=1` includes them for a local preview build only.
- The build validates every article (frontmatter, dates, slug, description length, image alt
  text, safe link URLs) and fails if a published article links to a draft.
- Raw HTML inside Markdown is escaped, never rendered.
- The "Articles" nav item appears automatically once at least one article is published.

## Build and routing

`npm run build` type-checks, builds the client, then prerenders static HTML for `/services`,
`/articles`, each published article and the 404 page (`scripts/prerender.mjs`), and generates
`sitemap.xml`. Prerendered pages are hydrated by the normal client bundle.

Hosting is Vercel. `vercel.json` serves the prerendered `.html` files at clean URLs, rewrites
the client-only routes (`/about`, `/projects`, `/contact`) to `index.html`, and returns the
prerendered `404.html` with a real 404 status for anything else. When adding a new client-only
route in `src/routes.tsx`, add a matching rewrite in `vercel.json`.
