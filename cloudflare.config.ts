import { defineConfig } from "cf/config"

/** One Worker that only serves static files. It has no public address yet. */
export default defineConfig({
    worker: {
        name: "derivada-institucional",
        compatibilityDate: "2026-12-17",
        workersDev: false,
        previewUrls: false,
        assets: {
            htmlHandling: "drop-trailing-slash",
            notFoundHandling: "404-page",
        },
    },
})
