import type { AstroIntegration } from "astro"

/**
 * Stops a build in Workers Builds unless it is the Preview of `development` or
 * the production build of `main`. The Preview command there already skips other
 * branches; without it, any of them would replace staging.
 */
export function publishCheck(): AstroIntegration {
    return {
        name: "publish-check",
        hooks: {
            "astro:build:start": () => {
                // The branch is absent on a computer and in the CI.
                const { CLOUDFLARE_PREVIEW_BUILD, WORKERS_CI_BRANCH } =
                    process.env
                if (WORKERS_CI_BRANCH === undefined) return
                const [environment, branch] =
                    CLOUDFLARE_PREVIEW_BUILD === "true"
                        ? ["homologação", "development"]
                        : ["produção", "main"]
                if (WORKERS_CI_BRANCH !== branch)
                    throw new Error(
                        `A branch "${WORKERS_CI_BRANCH}" não publica a ${environment}. Ver docs/OPERATIONS.md.`
                    )
            },
        },
    }
}
