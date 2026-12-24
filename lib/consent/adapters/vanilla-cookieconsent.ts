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
        eraseCookies(names) {
            eraseCookies(names)
            // On its own, the library only goes up a level from `www`. The
            // browser ignores domains that are not this site's.
            const labels = location.hostname.split(".")
            for (let level = 1; level < labels.length - 1; level++)
                eraseCookies(names, "/", labels.slice(level).join("."))
        },
    }
}
