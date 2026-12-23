export interface RichPart {
    text: string
    accent: boolean
}

/** Splits `*destaque*` markers into parts. `<RichText>` renders them. */
export function parseRich(text: string): RichPart[] {
    return text
        .split("*")
        .map((part, index) => ({ text: part, accent: index % 2 === 1 }))
        .filter((part) => part.text)
}
