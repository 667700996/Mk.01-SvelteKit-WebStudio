# MK.01 — SvelteKit studio

A design engineering portfolio: case studies, interactive labs and a journal.
SvelteKit 2, Svelte 5 runes, hand-written CSS on design tokens, and no runtime
npm dependencies.

The labs run on engines written for them. A WebGL2 toolkit drives a Stable
Fluids solver and Gray–Scott reaction–diffusion. A Web Audio synthesiser with a
look-ahead scheduler drives 16,384 GPU-instanced particles. Particle typography
renders on an OffscreenCanvas in a worker. A CRDT syncs replicas over a network
you can break, and a Pratt-parsed formula language recomputes a living document
in topological order. [docs/engines.md](docs/engines.md) covers the techniques,
and [docs/adr](docs/adr) records the decisions behind them.

## Getting started

Requires Node 22.18 or later: `svelte.config.ts` relies on Node's built-in
TypeScript support.

```sh
npm install
npm run dev
```

| Script              | What it does                                                  |
| ------------------- | ------------------------------------------------------------- |
| `npm run dev`       | Development server                                            |
| `npm run build`     | Production build; a broken internal page link fails it        |
| `npm run preview`   | Serves the production build                                   |
| `npm run check`     | Type-checks TypeScript and Svelte                             |
| `npm run lint`      | Prettier (everything but `.svelte` files) and ESLint          |
| `npm run format`    | Applies Prettier                                              |
| `npm run test:unit` | Vitest: engines and utilities, property-based where it counts |
| `npm run test:e2e`  | Playwright against the production build, desktop and mobile   |
| `npm test`          | Both, unit first                                              |

The first browser test run needs a browser: `npx playwright install chromium`.

## Where things live

| Path                           | Contents                                                  |
| ------------------------------ | --------------------------------------------------------- |
| `src/routes`                   | Pages, feeds (`rss.xml`, `sitemap.xml`), `search.json`    |
| `src/posts/*.md`               | Journal entries                                           |
| `src/content/articles/*.mdx`   | Longer journal entries                                    |
| `src/modules`                  | Project, lab and team lists, in display order             |
| `src/content/projects`         | Case-study bodies, one JSON file per project slug         |
| `src/content/experiments`      | Demo and source links, one JSON file per lab slug         |
| `src/config`, `src/lib/config` | Navigation; site name, URL and contact address            |
| `src/lib/styles`               | Tokens, base styles and article typography                |
| `src/lib/engine`               | The engines behind the labs, each with its unit tests     |
| `src/lib/components/labs`      | Lab instruments, shared controls, the code-split registry |

### Adding a journal entry

Create `src/posts/<slug>.md`. Reading time is measured from the text.

```md
---
title: "Title"
date: "2026-01-31"
description: "One sentence for the index, search and feeds."
category: "Process"
tags:
  - motion
draft: false
---
```

### Adding a lab

Write the engine in `src/lib/engine/<name>/`. Drive any canvas through
`createSurface`, and test the pure parts beside them. Then add the experiment to
`src/modules/labs/index.ts` and `src/content/experiments/<slug>.json`, and give
it a component in `src/lib/components/labs/experiments/` built from
`Instrument`, `Range`, `Toggle` and `Segmented`. Register it in
`src/lib/components/labs/registry.ts` so it loads as its own chunk.

### Adding a case study

Add it to `src/modules/work/index.ts`, create `src/content/projects/<slug>.json`,
and give it a drawing in `plateForProject` (`src/lib/components/ui/Plate.svelte`)
and its intro in `presentation` (`src/routes/work/[slug]/+page.svelte`).

## Deployment

`adapter-auto` detects Vercel, Netlify, Cloudflare Pages and similar hosts. Most
pages are prerendered; `/blog` and `/contact` need a server. Set the public URL in
`src/lib/config/site.ts` and `static/robots.txt`.

## Design

Tokens, type, colour, grid and motion are documented in
[docs/design-system.md](docs/design-system.md).
