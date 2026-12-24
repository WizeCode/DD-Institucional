import { defineConfig } from "cf/config"

/**
 * One Worker that only serves static files. Staging is its Preview, built by
 * `npm run build:preview`. The CLI refuses to deploy a Preview build to
 * production, and the reverse.
 *
 * Domains stay out of this file on purpose. With them here, every automatic
 * deploy replaces an existing DNS record without asking. Production has no
 * public address yet. See docs/OPERATIONS.md.
 */
export default defineConfig({
    worker: {
        name: "derivada-institucional",
        compatibilityDate: "2026-12-17",
        // No public copies in workers.dev. Previews answer in subdomains of
        // `site.derivadaengenharia.com`, connected outside this file.
        workersDev: false,
        previewUrls: false,
        assets: {
            htmlHandling: "drop-trailing-slash",
            notFoundHandling: "404-page",
        },
    },
})
