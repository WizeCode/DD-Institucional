import type { EmailMessage } from "@/lib/email"
import { backupEmailHtml } from "./backup-email-html"
import type { Submission } from "./types"

const SUBJECTS: Record<Submission["form"], string> = {
    contato: "Pedido de orçamento pelo site",
}

const INTRO =
    "A automação não confirmou este pedido, então ele pode não estar na planilha. Confira antes de cadastrar: em caso de demora, ela pode ter recebido mesmo assim."

/**
 * Every field under the name n8n receives it by. The visitor has no e-mail
 * address, so there is nobody to reply to: the contact is the phone.
 */
export function backupEmail({ form, fields }: Submission): EmailMessage {
    const lines = Object.entries(fields).map(
        // Indented, so a line typed by the visitor never looks like a field.
        ([name, value]) => `${name}: ${value.replace(/\r?\n/g, "\n    ")}`
    )
    return {
        subject: `${SUBJECTS[form]}: ${fields.nome.replace(/\s+/g, " ")}`,
        text: `${INTRO}\n\n${lines.join("\n")}\n`,
        html: backupEmailHtml(SUBJECTS[form], INTRO, fields),
    }
}
