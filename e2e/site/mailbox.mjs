// The mailbox of the backup e-mails. The local Workers runtime does not send
// what goes through the e-mail binding: it writes each message to these files.
import { glob, readFile } from "node:fs/promises"

const TEXTS = 
    ".cloudflare/e2e/*/.cloudflare/tmp/email/*/email-text/*.txt"

/** `name: value` lines; the next lines of a long value are indented. */
function parseFields(text) {
    const fields = {}
    let last
    for (const line of text.trimEnd().split("\n")) {
        const [, name, value] = line.match(/^([a-z_]+): (.*)$/) ?? []
        if (name) fields[(last = name)] = value
        else if (last) fields[last] += `\n${line.replace(/^ {4}/, "")}`
    }
    return fields
}

/** Backup e-mails about this visitor. */
export async function readMailbox(name) {
    const messages = []
    for await (const file of glob(TEXTS)) {
        const fields = parseFields(await readFile(file, "utf8"))
        if (fields.nome === name)
            messages.push({ destination: "backup", fields })
    }
    return messages
}
