/** Validated data of one form, ready to leave the site. */
export interface Submission {
    /** Path of the n8n webhook, also the name used in logs. */
    form: "contato"
    /** Sent as they are: names and values are the contract with n8n. */
    fields: Record<string, string>
}

export interface Webhook {
    url: string
    secret: string
}
