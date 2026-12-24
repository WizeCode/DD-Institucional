import { appendFile } from "node:fs/promises"
import type { AstroIntegration } from "astro"

/**
 * Writes the `_headers` and `_redirects` files the Worker applies to static
 * files. They are not in `public/` because the rules depend on the environment
 * and on the pages built.
 *
 * `_headers` does not reach responses produced by code: a route rendered on
 * demand must set `X-Robots-Tag` itself.
 */
export function edgeRules(): AstroIntegration {
    let isStaging = false

    return {
        name: "edge-rules",
        hooks: {
            "astro:build:setup": ({ vite }) => {
                isStaging = vite.mode === "staging"
            },
            "astro:build:done": async ({ dir, pages }) => {
                // Only production may be indexed.
                if (isStaging)
                    await appendFile(
                        new URL("_headers", dir),
                        "\n/*\n  X-Robots-Tag: noindex, nofollow\n"
                    )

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
