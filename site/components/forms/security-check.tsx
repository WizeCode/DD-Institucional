import { useEffect, useState } from "react"
import { TURNSTILE_SITE_KEY } from "astro:env/client"
import { Loader2 } from "lucide-react"
import { SecurityWidget } from "@/lib/turnstile/widget"
import { cn } from "@/lib/utils"
import {
    WhatsappHint,
    type WhatsappHintData,
} from "@/site/components/forms/whatsapp-hint"

type Cause = "blocked" | "browser" | "error"

export interface SecurityCheckData {
    checking: string
    errorCode: string
    failures: Record<Cause, { title: string; howToFix: string }>
    whatsapp: WhatsappHintData
}

type Status =
    | { type: "checking" }
    | { type: "passed" }
    | { type: "failed"; cause: Cause; code?: string }

/** A blocker may stop the script from loading, and then no callback runs. */
const TIMEOUT_MS = 15_000
/** On a good network nobody sees the indicator. */
const INDICATOR_DELAY_MS = 2_500

/**
 * Security check of a form and its messages.
 *
 * Calls `onToken` with the token, and with `null` when it expires or fails. A
 * token works once: change `key` after each submission to get another.
 */
export function SecurityCheck({
    data,
    onToken,
}: {
    data: SecurityCheckData
    onToken: (token: string | null) => void
}) {
    const [status, setStatus] = useState<Status>({ type: "checking" })
    const [isSlow, setIsSlow] = useState(false)
    const [isInteractive, setIsInteractive] = useState(false)
    const [isWaitingForClick, setIsWaitingForClick] = useState(false)

    useEffect(() => {
        if (status.type !== "checking") return
        const indicator = setTimeout(() => setIsSlow(true), INDICATOR_DELAY_MS)
        return () => clearTimeout(indicator)
    }, [status.type])

    // A checkbox on the screen is an answer: the visitor may take any time.
    useEffect(() => {
        if (status.type !== "checking" || isWaitingForClick) return
        const limit = setTimeout(
            () => setStatus({ type: "failed", cause: "blocked" }),
            TIMEOUT_MS
        )
        return () => clearTimeout(limit)
    }, [status.type, isWaitingForClick])

    function fail(cause: Cause, code?: string) {
        setStatus({ type: "failed", cause, code })
        onToken(null)
    }

    function askForClick() {
        setIsInteractive(true)
        setIsWaitingForClick(true)
        // On a slow network the checkbox may come after the warning.
        setStatus((current) =>
            current.type === "failed" && current.cause === "blocked"
                ? { type: "checking" }
                : current
        )
    }

    // `onAsk` runs before the checkbox is drawn, so the container
    // is already open when it appears.
    const isVisible =
        isInteractive ||
        status.type === "failed" ||
        (status.type === "checking" && isSlow)

    return (
        <div
            className={cn(
                "space-y-1.5",
                isVisible ? "mb-6" : "h-0 overflow-hidden"
            )}
        >
            {status.type === "checking" && isSlow && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-3.5 animate-spin" />
                    {data.checking}
                </p>
            )}
            {status.type === "failed" && (
                <div
                    role="alert"
                    data-position="falha_na_verificacao"
                    className="space-y-1 rounded-md border border-destructive/50 bg-destructive/5 p-3 text-sm text-destructive"
                >
                    <p className="font-medium">
                        {data.failures[status.cause].title}
                    </p>
                    <p>{data.failures[status.cause].howToFix}</p>
                    <WhatsappHint {...data.whatsapp} />
                    {status.code && (
                        <p className="text-xs opacity-80">
                            {data.errorCode} {status.code}
                        </p>
                    )}
                </div>
            )}
            <SecurityWidget
                siteKey={TURNSTILE_SITE_KEY}
                onAsk={askForClick}
                onAnswer={() => setIsWaitingForClick(false)}
                onPass={(token) => {
                    setStatus({ type: "passed" })
                    onToken(token)
                }}
                onExpire={() => {
                    setStatus({ type: "checking" })
                    setIsSlow(false)
                    setIsWaitingForClick(false)
                    onToken(null)
                }}
                onError={(code) => fail("error", code)}
                onUnsupported={() => fail("browser")}
            />
        </div>
    )
}
