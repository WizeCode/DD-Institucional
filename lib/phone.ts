/** Area code, then nine digits (mobile, starts with 9) or eight (landline). */
const NATIONAL = /^[1-9]{2}(9\d{8}|[2-5]\d{7})$/

/** Only the digits, without the country code of a number pasted whole. */
function nationalDigits(value: string) {
    const digits = value.replace(/\D/g, "")
    // 55 is an area code too: it only goes when a whole number is left.
    const rest = digits.replace(/^55/, "")
    return digits.length > 11 && NATIONAL.test(rest) ? rest : digits
}

export const isBrazilianPhone = (value: string) =>
    /^[\d\s()+-]*$/.test(value) && NATIONAL.test(nationalDigits(value))

/** `34 90000-0000`, also while it is being typed. Extra digits are dropped. */
export function formatPhone(value: string) {
    const digits = nationalDigits(value).slice(0, 11)
    const area = digits.slice(0, 2)
    const number = digits.slice(2)
    if (!number) return area
    const prefix = digits.length > 10 ? 5 : 4
    if (number.length <= prefix) return `${area} ${number}`
    return `${area} ${number.slice(0, prefix)}-${number.slice(prefix)}`
}
