import type { EmailMessage, EmailSender } from "../types"

/** The part of the Worker's `send_email` binding used here. */
export interface CloudflareEmailBinding {
    send(
        message: EmailMessage & {
            from: { email: string; name: string }
            to: string
        }
    ): Promise<unknown>
}

interface Addresses {
    from: { email: string; name: string }
    to: string
}

/** Cloudflare Email Sending. */
export function cloudflareEmail(
    binding: CloudflareEmailBinding,
    addresses: Addresses
): EmailSender {
    return {
        async send(message) {
            await binding.send({ ...message, ...addresses })
        },
    }
}
