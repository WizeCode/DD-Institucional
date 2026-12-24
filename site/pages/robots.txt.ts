import type { APIRoute } from "astro"
import { aiCrawlers } from "@/site/data/robots.data"

// Staging is kept out of search by the `X-Robots-Tag` header, not here: a
// crawler has to be able to read the page to see it.
export const GET: APIRoute = ({ site }) =>
    new Response(`User-agent: *
Allow: /

${aiCrawlers.map((crawler) => `User-agent: ${crawler}`).join("\n")}
Allow: /

Sitemap: ${new URL("/sitemap.xml", site).href}
`)
