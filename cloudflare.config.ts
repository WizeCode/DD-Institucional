import { defineConfig } from "cf/config"

/**
 * One Worker per environment, both serving only static files. Staging is the
 * build with `--mode staging`; any other mode is production.
 *
 * Staging is not a Preview of the production Worker: a Preview answers at
 * `<name>.<domain>`, so `staging.derivadaengenharia.com` would need a wildcard
 * record on the domain where the WordPress site lives.
 *
 * Domains stay out of this file on purpose. With them here, every automatic
 * deploy replaces an existing DNS record without asking. Production has no
 * public address yet. See docs/OPERATIONS.md.
 */
export default defineConfig(({ mode }) => ({
    worker: {
        name:
            mode === "staging"
                ? "derivada-institucional-staging"
                : "derivada-institucional",
        compatibilityDate: "2026-12-17",
        workersDev: false,
        previewUrls: false,
        assets: {
            htmlHandling: "drop-trailing-slash",
            notFoundHandling: "404-page",
        },
    },
}))
