export interface EmailMessage {
    subject: string
    text: string
}

/**
 * Contract every e-mail vendor implements. Sender and recipient belong to the
 * adapter: whoever sends a message cannot choose where it goes.
 */
export interface EmailSender {
    /** Rejects when the message was not accepted. */
    send(message: EmailMessage): Promise<void>
}
