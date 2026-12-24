import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Look shared by the one-line and the multi-line text fields. */
export const inputClasses =
    "block w-full rounded-lg border border-muted-foreground bg-background px-3 py-2 text-base leading-[1.4] placeholder:text-muted-foreground aria-invalid:border-destructive"

function Input({ className, ...props }: ComponentProps<"input">) {
    return <input className={cn(inputClasses, "h-10", className)} {...props} />
}

export { Input }
