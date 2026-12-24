const format = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
})

/** Date and time in Brasília, wherever the code runs. */
export function brasiliaTime(moment: Date): { data: string; hora: string } {
    const part = Object.fromEntries(
        format.formatToParts(moment).map(({ type, value }) => [type, value])
    )
    return {
        data: `${part.day}/${part.month}/${part.year}`,
        hora: `${part.hour}:${part.minute}:${part.second}`,
    }
}
