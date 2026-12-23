import { Dialog as SheetPrimitive } from "radix-ui"
import type { ComponentProps } from "react"
import { cn } from "@/lib/utils"

/** Side panel over the page: shadcn's Sheet, with only the right side. */
const Sheet = SheetPrimitive.Root
const SheetTrigger = SheetPrimitive.Trigger
const SheetClose = SheetPrimitive.Close
const SheetTitle = SheetPrimitive.Title

function SheetContent({
    className,
    ...props
}: ComponentProps<typeof SheetPrimitive.Content>) {
    return (
        <SheetPrimitive.Portal>
            <SheetPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 duration-200 data-closed:animate-out data-closed:fade-out-0 data-open:animate-in data-open:fade-in-0" />
            <SheetPrimitive.Content
                className={cn(
                    "fixed inset-y-0 right-0 z-50 flex flex-col overflow-y-auto shadow-[0_0_32px_rgb(0_0_0/0.1)] duration-300 data-closed:animate-out data-closed:slide-out-to-right data-open:animate-in data-open:slide-in-from-right motion-reduce:animate-none",
                    className
                )}
                {...props}
            />
        </SheetPrimitive.Portal>
    )
}

export { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger }
