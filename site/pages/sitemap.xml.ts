import type { APIRoute } from "astro"
import { sitemapPaths } from "@/site/data/sitemap.data"

// Addresses only: search engines ignore priority and frequency, and a date that
// changes on every build teaches them to ignore the date too.
export const GET: APIRoute = ({ site }) => {
    const urls = sitemapPaths.map(
        (path) => `<url><loc>${new URL(path, site).href}</loc></url>`
    )
    return new Response(
        `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`,
        { headers: { "Content-Type": "application/xml" } }
    )
}
