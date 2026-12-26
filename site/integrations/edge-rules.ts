import { appendFile } from "node:fs/promises"
import type { AstroIntegration } from "astro"
import { oldAddresses } from "../data/redirects.data"

/**
 * Writes the `_headers` and `_redirects` files the Worker applies to static
 * files. They are not in `public/` because the rules depend on the environment
 * and on the pages built.
 *
 * `_headers` does not reach responses produced by code: a route rendered on
 * demand must set `X-Robots-Tag` itself.
 */
export function edgeRules(): AstroIntegration {
    // Set by `build:preview`. Cloudflare's plugin reads the same variable to mark
    // the build, and the CLI refuses a marked one in production.
    const isPreview = process.env.CLOUDFLARE_PREVIEW_BUILD === "true"

    return {
        name: "edge-rules",
        hooks: {
            "astro:build:done": async ({ dir, pages }) => {
                // Only production may be indexed, and Cloudflare does not
                // block Previews that answer on our own domain.
                if (isPreview)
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
                for (const { from, to } of oldAddresses)
                    redirects.push(`${from} ${to} 308`)
                await appendFile(
                    new URL("_redirects", dir),
                    `\n${redirects.join("\n")}\n`
                )
            },
        },
    }
}
