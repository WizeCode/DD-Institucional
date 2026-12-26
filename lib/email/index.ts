import {
    cloudflareEmail,
    type CloudflareEmailBinding,
} from "./adapters/cloudflare"
import type { EmailAddresses, EmailSender } from "./types"

/** What the chosen vendor needs from the Worker. */
export type EmailBinding = CloudflareEmailBinding

/** To change vendor, implement `EmailSender` and swap the adapter here. */
export const createEmailSender: (
    binding: EmailBinding,
    addresses: EmailAddresses
) => EmailSender = cloudflareEmail

export type { EmailMessage, EmailSender } from "./types"
