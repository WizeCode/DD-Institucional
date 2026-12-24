export const SITEVERIFY =
    "https://challenges.cloudflare.com/turnstile/v0/siteverify"
const TIMEOUT_MS = 5_000

/** Cloudflare gave no verdict: the visitor has nothing to correct. */
export const UNAVAILABLE = "siteverify-unavailable"

/**
 * Resolves with why the token was refused, or `null` when it is valid. A token
 * is valid once, so the same request sent twice is only delivered once.
 */
export async function tokenRefusal(
    token: string,
    { url, secret }: { url: string; secret: string }
): Promise<string | null> {
    if (!token) return "missing-token"
    try {
        const response = await fetch(url, {
            method: "POST",
            body: new URLSearchParams({ secret, response: token }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        })
        const result = (await response.json()) as {
            success?: boolean
            "error-codes"?: string[]
        }
        if (result.success === true) return null
        const codes = result["error-codes"]?.join(",")
        return !codes || codes === "internal-error" ? UNAVAILABLE : codes
    } catch {
        return UNAVAILABLE
    }
}
