import {
    acceptCategory,
    eraseCookies,
    run,
    validConsent,
} from "vanilla-cookieconsent/dist/core/cookieconsent-core.esm.js"
import { CONSENT_COOKIE } from "../config"
import type { ChoiceListener, ConsentCategory, ConsentStore } from "../types"

/** Only the library's core: its notice traps the keyboard and is not used. */
export async function createConsentStore(
    onChoice: ChoiceListener
): Promise<ConsentStore> {
    await run({
        // It would also refuse to run in automated browsers.
        hideFromBots: false,
        cookie: { name: CONSENT_COOKIE },
        categories: { marketing: {}, statistics: {}, preferences: {} },
        onFirstConsent: ({ cookie }) =>
            onChoice({
                accepted: cookie.categories as ConsentCategory[],
                revoked: false,
            }),
        onChange: ({ cookie, changedCategories }) =>
            onChoice({
                accepted: cookie.categories as ConsentCategory[],
                revoked: changedCategories.some(
                    (category) => !cookie.categories.includes(category)
                ),
            }),
    })
    return {
        hasChoice: validConsent,
        choose: (answer) => acceptCategory(answer === "accept" ? "all" : []),
        eraseCookies,
    }
}
