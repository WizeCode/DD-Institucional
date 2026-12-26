import { bindings, defineConfig } from "cf/config"

/**
 * One Worker: static files and the route that receives the form. Staging is its Preview, built by
 * `npm run build:preview`. The CLI refuses to deploy a Preview build to
 * production, and the reverse.
 *
 * Domains stay out of this file on purpose. With them here, every automatic
 * deploy replaces an existing DNS record without asking. The `www` routes live
 * in the dashboard. See docs/OPERATIONS.md.
 */
export default defineConfig(({ isPreview, mode }) => ({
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
        env: {
            // Decides which webhook is acceptable: `astro dev` counts as Preview.
            SITE_ENVIRONMENT: bindings.text(
                isPreview || mode === "development" ? "preview" : "production"
            ),
            // Declared without a value: this repository is public. Production
            // refuses to deploy if any is missing. A Preview does not check: it
            // publishes and the form answers 503. It never inherits production's.
            N8N_WEBHOOK_URL: bindings.secret(),
            N8N_WEBHOOK_SECRET: bindings.secret(),
            TURNSTILE_SECRET_KEY: bindings.secret(),
            BACKUP_EMAIL_FROM: bindings.secret(),
            BACKUP_EMAIL_TO: bindings.secret(),
            EMAIL: bindings.sendEmail(),
        },
        // The form logs codes when a delivery fails. Invocation logs stay off:
        // they keep the address and the headers of every visitor.
        observability: {
            logs: { enabled: true, invocationLogs: false },
        },
    },
}))
