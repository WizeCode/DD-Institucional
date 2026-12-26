import type { Submission, Webhook } from "./types"

const TIMEOUT_MS = 8_000

/** Resolves with why n8n did not accept the submission, or `null` if it did. */
export async function sendToN8n(
    { form, fields }: Submission,
    { url, secret }: Webhook
): Promise<string | null> {
    try {
        const response = await fetch(`${url}/${form}`, {
            method: "POST",
            headers: {
                "x-webhook-secret": secret,
                "Content-Type": "application/json",
            },
            body: JSON.stringify(fields),
            // Following a redirect would hand the data to another address.
            redirect: "manual",
            signal: AbortSignal.timeout(TIMEOUT_MS),
        })
        // The body may repeat the visitor's data: read nothing, log nothing.
        await response.body?.cancel()
        return response.ok ? null : `http_${response.status}`
    } catch (error) {
        return error instanceof Error && error.name === "TimeoutError"
            ? "timeout"
            : "network"
    }
}
