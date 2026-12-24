import { z } from "zod"
import { formatPhone, isBrazilianPhone } from "@/lib/phone"
import { solutions } from "@/lib/solutions"

/** Why a field was refused. The text of each one is in the form's `.data.ts`. */
export type FieldProblem = "required" | "invalid" | "tooLong"
const problem = (code: FieldProblem) => code

const text = (max: number) => z.string().trim().max(max, problem("tooLong"))

/** The same rules in the browser and in the server. */
export const contatoSchema = z.object({
    nome: text(100).min(1, problem("required")),
    telefone: text(30)
        .min(1, problem("required"))
        .refine(isBrazilianPhone, problem("invalid"))
        .transform(formatPhone),
    cidade: text(100).min(1, problem("required")),
    servicos: z
        .array(z.enum(solutions.map(({ name }) => name)))
        .min(1, problem("required")),
    mensagem: text(2000),
    consentimento: z.boolean().refine(Boolean, problem("required")),
})

/** What the visitor fills in. */
export type ContatoFormData = z.input<typeof contatoSchema>
/** The same data checked and in its final format. */
export type ContatoSubmission = z.output<typeof contatoSchema>
