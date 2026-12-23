import { SITE_URL } from "../site/ports.mjs"

export const baseURL = process.env.E2E_BASE_URL ?? SITE_URL
