import { solutions } from "@/lib/solutions"

/** Every indexable page. A new page must be added here. */
export const sitemapPaths = [
    "/",
    ...solutions.map(({ href }) => href),
    "/politica-de-privacidade",
]
