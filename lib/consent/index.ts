import { createConsentStore } from "./adapters/vanilla-cookieconsent"
import type { Consent } from "./types"

/** Cookies of Google Analytics, Google Ads and the Meta Pixel. */
const MEASUREMENT_COOKIES = /^_(ga|gid|gat|gac|gcl|fbp|fbc)/

/** Reads the saved choice and carries out every new one. */
export async function startConsent(): Promise<Consent> {
    const store = await createConsentStore(({ accepted, revoked }) => {
        window.applyConsent(accepted)
        if (accepted.length === 0) store.eraseCookies(MEASUREMENT_COOKIES)
        // Tags already running only stop with the page.
        if (revoked) location.reload()
    })
    return store
}
