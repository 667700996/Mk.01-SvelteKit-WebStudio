import { absoluteUrl } from "$lib/config/site";

export const prerender = true;

export function GET() {
  const sitemap = absoluteUrl("/sitemap.xml");
  const lines = ["User-agent: *", "Allow: /", ...(sitemap ? ["", `Sitemap: ${sitemap}`] : [])];
  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
