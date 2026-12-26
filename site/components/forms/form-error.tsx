import {
    WhatsappHint,
    type WhatsappHintData,
} from "@/site/components/forms/whatsapp-hint"
import type { FormFailure } from "@/site/lib/forms"

export interface FormErrorData {
    messages: Record<FormFailure, string>
    whatsapp: WhatsappHintData
}

/** Why the form was not sent and, unless the data can be corrected, WhatsApp. */
export function FormError({
    data: { messages, whatsapp },
    reason,
}: {
    data: FormErrorData
    reason: FormFailure
}) {
    return (
        <div
            role="alert"
            data-position="falha_no_envio"
            className="mt-4 space-y-1 text-destructive"
        >
            <p>{messages[reason]}</p>
            {reason !== "invalid" && <WhatsappHint {...whatsapp} />}
        </div>
    )
}
