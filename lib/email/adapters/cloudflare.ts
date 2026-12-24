import type { EmailAddresses, EmailMessage, EmailSender } from "../types"

/** The part of the Worker's `send_email` binding used here. */
export interface CloudflareEmailBinding {
    send(message: EmailMessage & EmailAddresses): Promise<unknown>
}

/** Cloudflare Email Sending. */
export function cloudflareEmail(
    binding: CloudflareEmailBinding,
    addresses: EmailAddresses
): EmailSender {
    return {
        async send(message) {
            await binding.send({ ...message, ...addresses })
        },
    }
}
