import { Turnstile } from "@marsidev/react-turnstile"
import { useState } from "react"

/** The least width of the "flexible" size, set by Cloudflare. */
const FLEXIBLE_MIN_WIDTH = 300

interface SecurityWidgetProps {
    siteKey: string
    /** The visitor passed; the token goes with the form. */
    onPass: (token: string) => void
    /** The token is no longer valid; the widget tries again by itself. */
    onExpire: () => void
    /** The visitor has to click on a checkbox, about to be drawn. */
    onAsk: () => void
    onAnswer: () => void
    onError: (code: string) => void
    onUnsupported: () => void
}

/**
 * The widget in the page. Managed: most visitors never see it, and the ones
 * Cloudflare suspects get a checkbox. Do not use `size: "invisible"`, which
 * hides the checkbox from them too.
 *
 * Where the form is narrower than the flexible size, as on a phone, the widget
 * is the compact one: the other takes its width even while hidden, and the page
 * would scroll sideways.
 */
export function SecurityWidget({
    siteKey,
    onPass,
    onExpire,
    onAsk,
    onAnswer,
    onError,
    onUnsupported,
}: SecurityWidgetProps) {
    const [size, setSize] = useState<"compact" | "flexible">()

    function measure(element: HTMLDivElement | null) {
        if (!element) return
        setSize(
            element.clientWidth < FLEXIBLE_MIN_WIDTH ? "compact" : "flexible"
        )
    }

    // The widget cannot change size after it is drawn.
    if (!size) return <div ref={measure} />

    return (
        <Turnstile
            siteKey={siteKey}
            options={{ appearance: "interaction-only", size }}
            onSuccess={onPass}
            onExpire={onExpire}
            onBeforeInteractive={onAsk}
            onAfterInteractive={onAnswer}
            onError={onError}
            onUnsupported={onUnsupported}
        />
    )
}
