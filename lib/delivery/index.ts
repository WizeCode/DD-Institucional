import type { EmailSender } from "@/lib/email"
import { backupEmail } from "./backup-email"
import { sendToN8n } from "./n8n"
import type { Submission, Webhook } from "./types"

const EMAIL_TIMEOUT_MS = 10_000

export interface Destinations {
    webhook: Webhook
    email: EmailSender
    /** Receives codes only, never what the visitor typed. */
    log: (event: string, details: Record<string, string>) => void
}

/** Never the message of the error: it may repeat an address. */
function errorCode(error: unknown) {
    if (!(error instanceof Error)) return "unknown"
    const { code } = error as { code?: unknown }
    return typeof code === "string" ? code : error.name
}

function withTimeout(work: Promise<void>, timeoutMs: number) {
    let timer: ReturnType<typeof setTimeout>
    const limit = new Promise<never>((_, reject) => {
        timer = setTimeout(
            () => reject(new DOMException("", "TimeoutError")),
            timeoutMs
        )
    })
    return Promise.race([work, limit]).finally(() => clearTimeout(timer))
}

/**
 * Delivers a submission that was already validated: n8n first and, when it does
 * not accept in time, a backup e-mail with everything it had. `true` when
 * either one accepted.
 */
export async function deliver(
    submission: Submission,
    { webhook, email, log }: Destinations
): Promise<boolean> {
    const { form } = submission
    const reason = await sendToN8n(submission, webhook)
    if (!reason) return true
    log("n8n_failed", { form, reason })

    try {
        await withTimeout(email.send(backupEmail(submission)), EMAIL_TIMEOUT_MS)
        log("backup_sent", { form })
        return true
    } catch (error) {
        log("backup_failed", { form, reason: errorCode(error) })
        return false
    }
}

export type { Submission, Webhook } from "./types"
