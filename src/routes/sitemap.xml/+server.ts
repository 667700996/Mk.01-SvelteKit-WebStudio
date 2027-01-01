import { error } from "@sveltejs/kit";

import { absoluteUrl, siteConfig } from "$lib/config/site";
import { footerNav } from "$config/navigation.config";
import { labExperiments } from "$modules/labs";
import { projects } from "$modules/work";
import { getAllPosts, getCategories } from "$lib/server/content";

// A sitemap lists full addresses, so it exists only once the site has one.
export const prerender = Boolean(siteConfig.url.origin);

export function GET() {
  if (!siteConfig.url.origin) error(404, "The site has no address yet");

  const posts = getAllPosts();
  const pages = footerNav
    .flatMap((group) => group.links.map((link) => link.href))
    .filter((href) => href.startsWith("/"));

  const paths = [
    ...pages,
    ...projects.map((project) => `/work/${project.slug}`),
    ...labExperiments.map((experiment) => `/labs/${experiment.slug}`),
    "/labs/relay",
    "/labs/pieces",
    ...(posts.length ? ["/blog"] : []),
    ...posts.map((post) => `/blog/${post.slug}`),
    ...getCategories().map((category) => `/blog/category/${category.slug}`),
  ];

  const urls = [...new Set(paths)]
    .map((path) => `  <url><loc>${absoluteUrl(path)}</loc></url>`)
    .join("\n");

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
}
