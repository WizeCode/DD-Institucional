import { z } from "zod"
import { brasiliaTime } from "@/lib/brasilia-time"
import { contactSchema } from "@/lib/contact/schema"
import { solutions } from "@/lib/solutions"
import { formEndpoint } from "@/site/lib/server/form-endpoint"

export const prerender = false

/** Pages that have the form. */
const pages = ["/", ...solutions.map(({ href }) => href)]

export const ALL = formEndpoint({
    form: "contato",
    schema: contactSchema.extend({ pagina: z.enum(pages) }),
    toFields: ({ servicos, consentimento: _, ...data }) => ({
        ...data,
        servicos: servicos.join(", "),
        consentimento: "Sim",
        ...brasiliaTime(new Date()),
    }),
})
