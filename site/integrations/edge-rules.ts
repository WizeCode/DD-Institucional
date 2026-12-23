import { appendFile } from "node:fs/promises"
import type { AstroIntegration } from "astro"

/**
 * Writes the `_redirects` file the Worker applies to static files. It is not in
 * `public/` because the rules depend on the pages built.
 */
export function edgeRules(): AstroIntegration {
    return {
        name: "edge-rules",
        hooks: {
            "astro:build:done": async ({ dir, pages }) => {
                // The Worker drops the slash with a temporary 307; search
                // engines need a permanent redirect.
                const redirects = pages
                    .map(({ pathname }) => `/${pathname}`)
                    .filter((path) => path !== "/" && path !== "/404")
                    .map((path) => `${path}/ ${path} 308`)
                await appendFile(
                    new URL("_redirects", dir),
                    `\n${redirects.join("\n")}\n`
                )
            },
        },
    }
}
