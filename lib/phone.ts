/** The area codes in use, then nine digits (mobile) or eight (landline). */
const NATIONAL =
    /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])(9\d{8}|[2-5]\d{7})$/
const NATIONAL_LENGTH = 11

/**
 * The digits without the country code of Brazil. A number of another country
 * keeps its `+`, so it never passes as a Brazilian one.
 */
function nationalDigits(value: string) {
    const digits = value.replace(/\D/g, "")
    if (/^\D*\+/.test(value))
        return digits.startsWith("55") ? digits.slice(2) : `+${digits}`
    // Without the `+`, 55 may be the area code: it only goes when what is left
    // is a whole number.
    const rest = digits.replace(/^55/, "")
    return digits.length > NATIONAL_LENGTH && NATIONAL.test(rest)
        ? rest
        : digits
}

export const isBrazilianPhone = (value: string) =>
    /^[\d\s()+-]*$/.test(value) && NATIONAL.test(nationalDigits(value))

/**
 * `34 90000-0000`, also while it is being typed. Extra digits are dropped,
 * except after 55: it may be the country code of a number still incomplete, and
 * cutting it would make a valid number of someone else.
 */
export function formatPhone(value: string) {
    const national = nationalDigits(value)
    if (national.startsWith("+")) return national
    const digits = national.startsWith("55")
        ? national.slice(0, NATIONAL_LENGTH + 2)
        : national.slice(0, NATIONAL_LENGTH)
    const area = digits.slice(0, 2)
    const number = digits.slice(2)
    if (!number) return area
    const prefix = digits.length > 10 ? 5 : 4
    if (number.length <= prefix) return `${area} ${number}`
    return `${area} ${number.slice(0, prefix)}-${number.slice(prefix)}`
}
