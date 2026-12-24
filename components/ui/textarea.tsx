import type { ComponentProps } from "react"
import { inputClasses } from "@/components/ui/input"
import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: ComponentProps<"textarea">) {
    return (
        <textarea
            className={cn(inputClasses, "min-h-20 resize-y", className)}
            {...props}
        />
    )
}

export { Textarea }
