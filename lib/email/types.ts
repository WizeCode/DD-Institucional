export interface EmailMessage {
    subject: string
    /** For apps that do not show HTML. */
    text: string
    html: string
}

export interface EmailAddresses {
    from: { email: string; name: string }
    /** All of them get the same message and see each other. */
    to: string[]
}

/**
 * Contract every e-mail vendor implements. Sender and recipient belong to the
 * adapter: whoever sends a message cannot choose where it goes.
 */
export interface EmailSender {
    /** Rejects when the message was not accepted. */
    send(message: EmailMessage): Promise<void>
}
