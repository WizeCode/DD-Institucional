// The build without screens has no types of its own.
declare module "vanilla-cookieconsent/dist/core/cookieconsent-core.esm.js" {
    import type CookieConsent from "vanilla-cookieconsent"

    export function run(
        config: Omit<CookieConsent.CookieConsentConfig, "language">
    ): Promise<void>
    export const acceptCategory: typeof CookieConsent.acceptCategory
    export const eraseCookies: typeof CookieConsent.eraseCookies
    export const validConsent: typeof CookieConsent.validConsent
}
