import type { ComponentProps } from "react"
import { Check } from "lucide-react"
import { cn } from "@/lib/utils"

/** The browser's own checkbox, so it also works before the JavaScript loads. */
function Checkbox({
    className,
    ...props
}: Omit<ComponentProps<"input">, "type">) {
    return (
        <span className="relative inline-flex shrink-0">
            <input
                type="checkbox"
                className={cn(
                    "peer size-[1.125rem] appearance-none rounded-sm border border-foreground bg-background aria-invalid:border-destructive",
                    className
                )}
                {...props}
            />
            <Check
                aria-hidden
                strokeWidth={3}
                className="pointer-events-none absolute inset-0 m-auto size-3.5 opacity-0 peer-checked:opacity-100"
            />
        </span>
    )
}

export { Checkbox }
