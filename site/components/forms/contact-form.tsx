import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { buttonVariants } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
    contactSchema,
    type ContactValues,
    type ContactSubmission,
    type FieldProblem,
} from "@/lib/contact/schema"
import type { Link } from "@/lib/link"
import { trackLead } from "@/lib/measurement"
import { solutions } from "@/lib/solutions"
import { cn } from "@/lib/utils"
import {
    errorProps,
    Field,
    FieldError,
    FieldName,
    fieldNameClasses,
} from "@/site/components/forms/fields/field"
import { PhoneInput } from "@/site/components/forms/fields/phone-input"
import {
    FormError,
    type FormErrorData,
} from "@/site/components/forms/form-error"
import {
    SecurityCheck,
    type SecurityCheckData,
} from "@/site/components/forms/security-check"
import { postForm, type FormFailure } from "@/site/lib/forms"

interface FieldText {
    label: string
    placeholder: string
}

export interface ContactFormData {
    requiredMark: string
    fields: {
        name: FieldText
        phone: FieldText
        city: FieldText
        solutions: { label: string }
        message: FieldText
    }
    /** The phone is the only field with a format to respect. */
    errors: Record<FieldProblem, string>
    consent: { before: string; link: Link; after: string; error: string }
    submit: { idle: string; sending: string }
    success: string
}

interface ContactFormProps {
    data: ContactFormData
    securityCheck: SecurityCheckData
    formError: FormErrorData
}

const EMPTY: ContactValues = {
    nome: "",
    telefone: "",
    cidade: "",
    servicos: [],
    mensagem: "",
    consentimento: false,
}

/** Use through `contact-form.astro`, which brings the texts and hydrates it. */
export function ContactForm({
    data: { requiredMark, fields, errors: texts, consent, submit, success },
    securityCheck,
    formError,
}: ContactFormProps) {
    const [token, setToken] = useState<string | null>(null)
    // A token works once: a new widget brings another after each submission.
    const [checkKey, setCheckKey] = useState(0)
    const [outcome, setOutcome] = useState<"delivered" | FormFailure>()

    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ContactValues, unknown, ContactSubmission>({
        resolver: zodResolver(contactSchema),
        defaultValues: EMPTY,
    })

    const errorOf = (name: keyof ContactValues) => {
        const problem = errors[name]?.message as FieldProblem | undefined
        return problem && texts[problem]
    }

    async function onSubmit(values: ContactSubmission) {
        setOutcome(undefined)
        const page = location.pathname
        const result = await postForm("/api/contato", {
            ...values,
            pagina: page,
            token,
        })
        // Accepted or not, the server used the token.
        setToken(null)
        setCheckKey((key) => key + 1)
        setOutcome(result.success ? "delivered" : result.reason)
        if (result.success) {
            trackLead(page, values.servicos)
            reset(EMPTY)
        }
    }

    return (
        <form
            noValidate
            onSubmit={handleSubmit(onSubmit, () => setOutcome(undefined))}
            className="space-y-6 text-base leading-[1.4]"
        >
            <Field
                id="nome"
                label={fields.name.label}
                requiredMark={requiredMark}
                error={errorOf("nome")}
            >
                <Input
                    id="nome"
                    placeholder={fields.name.placeholder}
                    autoComplete="name"
                    aria-required
                    {...errorProps("nome", errorOf("nome"))}
                    {...register("nome")}
                />
            </Field>
            <Field
                id="telefone"
                label={fields.phone.label}
                requiredMark={requiredMark}
                error={errorOf("telefone")}
            >
                <PhoneInput
                    id="telefone"
                    placeholder={fields.phone.placeholder}
                    autoComplete="tel"
                    aria-required
                    {...errorProps("telefone", errorOf("telefone"))}
                    {...register("telefone")}
                />
            </Field>
            <Field
                id="cidade"
                label={fields.city.label}
                requiredMark={requiredMark}
                error={errorOf("cidade")}
            >
                <Input
                    id="cidade"
                    placeholder={fields.city.placeholder}
                    autoComplete="address-level2"
                    aria-required
                    {...errorProps("cidade", errorOf("cidade"))}
                    {...register("cidade")}
                />
            </Field>

            <fieldset {...errorProps("servicos", errorOf("servicos"))}>
                <legend className={fieldNameClasses}>
                    <FieldName
                        label={fields.solutions.label}
                        requiredMark={requiredMark}
                    />
                </legend>
                {/* A margin, not a gap: it counts at the end of the line too, and the lines break where they did on the WordPress site. */}
                <div className="flex flex-wrap gap-y-2 pt-1.5 pb-1">
                    {solutions.map(({ name }) => (
                        <label
                            key={name}
                            className="mr-4 flex items-center gap-2.5 leading-5"
                        >
                            <Checkbox
                                value={name}
                                aria-invalid={!!errors.servicos}
                                {...register("servicos")}
                            />
                            {name}
                        </label>
                    ))}
                </div>
                <FieldError id="servicos" error={errorOf("servicos")} />
            </fieldset>

            <Field
                id="mensagem"
                label={fields.message.label}
                error={errorOf("mensagem")}
            >
                <Textarea
                    id="mensagem"
                    placeholder={fields.message.placeholder}
                    {...errorProps("mensagem", errorOf("mensagem"))}
                    {...register("mensagem")}
                />
            </Field>

            <div className="pt-1.5">
                <div className="flex items-center gap-4">
                    <Checkbox
                        id="consentimento"
                        aria-required
                        {...errorProps(
                            "consentimento",
                            errors.consentimento && consent.error
                        )}
                        {...register("consentimento")}
                    />
                    <label htmlFor="consentimento" className="leading-5">
                        {consent.before}
                        {/* In another tab, so that what was typed is not lost. */}
                        <a
                            href={consent.link.href}
                            target="_blank"
                            className="font-bold"
                        >
                            {consent.link.label}
                        </a>
                        {consent.after}
                    </label>
                </div>
                <FieldError
                    id="consentimento"
                    error={errors.consentimento && consent.error}
                />
            </div>

            {/* Together: on its own, the closed widget would add one more gap. */}
            <div className="pt-1.75">
                <SecurityCheck
                    key={checkKey}
                    data={securityCheck}
                    onToken={setToken}
                />
                <button
                    type="submit"
                    disabled={isSubmitting || !token}
                    className={cn(
                        buttonVariants(),
                        // Paler than the other buttons, as on the WordPress site.
                        "w-full bg-primary/85 hover:scale-none hover:bg-primary",
                        "disabled:pointer-events-none disabled:opacity-60"
                    )}
                >
                    {isSubmitting ? submit.sending : submit.idle}
                </button>
                {/* Always present: a screen reader only announces what changes. */}
                <p role="status" className="not-empty:mt-4">
                    {outcome === "delivered" && success}
                </p>
                {outcome && outcome !== "delivered" && (
                    <FormError data={formError} reason={outcome} />
                )}
            </div>
        </form>
    )
}
