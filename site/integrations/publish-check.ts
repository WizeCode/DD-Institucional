import type { AstroIntegration } from "astro"

/** The only branch that publishes each environment. */
const BRANCHES = { staging: "development", production: "main" }

/**
 * Stops a build in Workers Builds from any other branch, or of the wrong
 * environment: a production build on staging would let search engines in.
 * The deploy only runs after a build that succeeds.
 */
export function publishCheck(): AstroIntegration {
    return {
        name: "publish-check",
        hooks: {
            "astro:build:setup": ({ vite }) => {
                // Set by Workers Builds; absent on a computer and in the CI.
                const branch = process.env.WORKERS_CI_BRANCH
                if (branch === undefined) return
                const environment =
                    vite.mode === "staging" ? "staging" : "production"
                if (branch !== BRANCHES[environment])
                    throw new Error(
                        `A branch "${branch}" não publica o ambiente "${environment}". Ver docs/OPERATIONS.md.`
                    )
            },
        },
    }
}
