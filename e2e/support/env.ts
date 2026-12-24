import { SITE_URL, STAGING_URL } from "../site/ports.mjs"

export const baseURL = process.env.E2E_BASE_URL ?? SITE_URL

/** Staging build of the same code; only the local site has one beside it. */
export const stagingURL =
    new URL(baseURL).origin === SITE_URL ? STAGING_URL : undefined
