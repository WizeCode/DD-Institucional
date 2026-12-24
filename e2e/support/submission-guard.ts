import {
    NO_EMAIL_URL,
    SITE_URL,
    STAGING_URL,
    WRONG_WEBHOOK_URL,
} from "../site/ports.mjs"

const LOCAL_SITES = [SITE_URL, STAGING_URL, NO_EMAIL_URL, WRONG_WEBHOOK_URL]

const PRODUCTION_DOMAIN = "derivadaengenharia.com"
const PRODUCTION_HOSTS = [PRODUCTION_DOMAIN, `www.${PRODUCTION_DOMAIN}`]

export function isProduction(url: string) {
    // A trailing dot is the same DNS name.
    return PRODUCTION_HOSTS.includes(new URL(url).hostname.replace(/\.$/, ""))
}

/**
 * Why the form may not be submitted to `url`, or `null` when it may.
 *
 * Deny by default: any address could be production under another name. Only the
 * site started by `npm run e2e:site` and hosts listed in
 * `E2E_ALLOW_SUBMIT_HOSTS` are accepted. Production is refused even if listed.
 */
export function submissionBlock(
    url: string,
    allowed = process.env.E2E_ALLOW_SUBMIT_HOSTS ?? ""
): string | null {
    const { origin, host } = new URL(url)

    if (isProduction(url))
        return `${host} é produção: envio de formulário proibido.`
    if (LOCAL_SITES.includes(origin)) return null

    const hosts = allowed.split(",").map((item) => item.trim())
    if (hosts.includes(host)) return null
    return `${host} não está em E2E_ALLOW_SUBMIT_HOSTS: envio de formulário bloqueado.`
}
