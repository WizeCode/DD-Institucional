import type { ChangeEvent, ComponentProps, RefCallback } from "react"
import { Input } from "@/components/ui/input"
import { formatPhone } from "@/lib/phone"

/** Formats what was typed, and keeps the cursor by the same digit. */
function format(input: HTMLInputElement) {
    const cursor = input.selectionStart ?? input.value.length
    const isAtEnd = cursor === input.value.length
    const digits = input.value.slice(0, cursor).replace(/\D/g, "").length
    input.value = formatPhone(input.value)
    if (isAtEnd) return
    const [before] = input.value.match(`^(\\D*\\d){${digits}}`) ?? [""]
    input.setSelectionRange(before.length, before.length)
}

/** Brazilian phone, formatted while it is typed. */
export function PhoneInput({
    ref,
    onChange,
    ...props
}: Omit<ComponentProps<"input">, "ref"> & {
    ref: RefCallback<HTMLInputElement>
}) {
    return (
        <Input
            type="tel"
            {...props}
            ref={(input) => {
                // Typed before the JavaScript loaded.
                if (input) input.value = formatPhone(input.value)
                return ref(input)
            }}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
                format(event.target)
                onChange?.(event)
            }}
        />
    )
}
