import type { solutions } from "@/lib/solutions"

/**
 * What the site tells GTM. The client's tags depend on these names: change them
 * together with docs/GTM.md. Never pass anything the visitor typed.
 */
type MeasurementEvent =
    | { event: "generate_lead"; pagina_origem: string; solucoes: string }
    | { event: "whatsapp_click"; posicao?: string }

declare global {
    interface Window {
        /** Created by consent-mode.astro, before any other script. */
        dataLayer: unknown[]
    }
}

function send(event: MeasurementEvent) {
    window.dataLayer.push(event)
}

/** Only after the server confirms that the Lead was delivered. */
export function trackLead(
    page: string,
    chosen: (typeof solutions)[number]["name"][]
) {
    send({
        event: "generate_lead",
        pagina_origem: page,
        solucoes: chosen.join(", "),
    })
}

/** Opening the conversation is not a Lead: nobody knows who the visitor is. */
export function trackWhatsappClick(position?: string) {
    send({ event: "whatsapp_click", posicao: position })
}
