import type { Link } from "@/lib/link"
import type { FormFailure } from "@/site/lib/forms"

export interface FormErrorData {
    messages: Record<FormFailure, string>
    whatsapp: { before: string; link: Link; after: string }
}

/** Why the form was not sent and, when it is not up to the visitor, WhatsApp. */
export function FormError({
    data: { messages, whatsapp },
    reason,
}: {
    data: FormErrorData
    reason: FormFailure
}) {
    const notUpToVisitor = reason === "failed" || reason === "unavailable"
    return (
        <div role="alert" className="mt-4 space-y-1 text-destructive">
            <p>{messages[reason]}</p>
            {notUpToVisitor && (
                <p>
                    {whatsapp.before}
                    <a
                        href={whatsapp.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-bold underline"
                    >
                        {whatsapp.link.label}
                    </a>
                    {whatsapp.after}
                </p>
            )}
        </div>
    )
}
