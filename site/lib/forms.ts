/** Why the server refused; the form maps it to a text in its `.data.ts`. */
export type FormFailure = "invalid" | "security" | "unavailable" | "failed"

export type FormResult =
    { success: true } | { success: false; reason: FormFailure }

/** Above everything the server may wait for: Turnstile, n8n and e-mail. */
const TIMEOUT_MS = 30_000

/** Sends a form to its route in the Worker. Never rejects. */
export async function postForm(url: string, data: object): Promise<FormResult> {
    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        })
        const result = (await response.json()) as FormResult
        // An error page of the network in between is not an answer of the form.
        if (result.success === true || "reason" in result) return result
    } catch {
        // No connection, timeout or something that is not JSON.
    }
    return { success: false, reason: "failed" }
}
