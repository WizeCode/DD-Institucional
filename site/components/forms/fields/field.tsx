import type { ReactNode } from "react"

/** Name of a field, with the mark of the required ones. */
export function FieldName({
    label,
    requiredMark,
}: {
    label: string
    /** Absent when the field is optional. */
    requiredMark?: string
}) {
    return (
        <>
            {label}
            {requiredMark && (
                <span className="text-required"> {requiredMark}</span>
            )}
        </>
    )
}

export const fieldNameClasses =
    "mb-2 block w-fit text-base leading-[1.4] font-bold"

/** The error of a control goes under it, tied by `errorProps`. */
export function FieldError({ id, error }: { id: string; error?: string }) {
    if (!error) return null
    return (
        <p id={`${id}-erro`} className="mt-1.5 text-sm text-destructive">
            {error}
        </p>
    )
}

/** Attributes of a control that has a `<FieldError>` with the same `id`. */
export const errorProps = (id: string, error?: string) =>
    error ? { "aria-invalid": true, "aria-describedby": `${id}-erro` } : {}

/** Name, control and error of one text field. */
export function Field({
    id,
    label,
    requiredMark,
    error,
    children,
}: {
    /** The same as the control's. */
    id: string
    label: string
    requiredMark?: string
    error?: string
    children: ReactNode
}) {
    return (
        <div>
            <label htmlFor={id} className={fieldNameClasses}>
                <FieldName label={label} requiredMark={requiredMark} />
            </label>
            {children}
            <FieldError id={id} error={error} />
        </div>
    )
}
