import { XIcon } from "lucide-react"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { buttonVariants } from "@/components/ui/button"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { MenuIcon } from "@/lib/custom-icons"
import type { Link, MenuItem } from "@/lib/link"
import { cn } from "@/lib/utils"

interface MobileMenuProps {
    items: MenuItem[]
    label: string
    /** Address of this page, highlighted in the menu. */
    currentPath?: string
    title: string
    openLabel: string
    closeLabel: string
    quote: Link
}

const linkClass =
    "inline-block p-2 leading-6 transition-colors hover:text-primary"

/** Button and side panel with the menu on small screens. */
export function MobileMenu({
    items,
    label,
    currentPath,
    title,
    openLabel,
    closeLabel,
    quote,
}: MobileMenuProps) {
    const [isOpen, setIsOpen] = useState(false)
    const hasNavigated = useRef(false)

    useEffect(() => {
        // Same width as the `lg` breakpoint, where the desktop menu takes over.
        const desktop = window.matchMedia("(min-width: 64.0625rem)")
        const close = () => setIsOpen(false)
        desktop.addEventListener("change", close)
        return () => desktop.removeEventListener("change", close)
    }, [])

    // Going back, or to a section of this page, must not leave the menu open.
    const closeOnNavigate = (event: MouseEvent) => {
        if (!(event.target as Element).closest("a")) return
        hasNavigated.current = true
        setIsOpen(false)
    }

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger
                aria-label={openLabel}
                // `after` enlarges the touch area without changing the look.
                className="relative block transition-colors after:absolute after:-inset-3 hover:text-primary"
            >
                <MenuIcon className="size-6" />
            </SheetTrigger>

            <SheetContent
                data-position="menu_celular"
                className="w-[85%] bg-panel px-6 pb-6 text-base font-bold text-chrome-foreground outline-none md:w-1/2"
                aria-describedby={undefined}
                onClick={closeOnNavigate}
                // Back to the button, except after a link to a section of this
                // page: the focus would scroll the page back to the top.
                onCloseAutoFocus={(event) => {
                    if (hasNavigated.current) event.preventDefault()
                    hasNavigated.current = false
                }}
                // Focus goes to the panel: Tab works from there and nothing
                // opens highlighted.
                onOpenAutoFocus={(event) => {
                    event.preventDefault()
                    ;(event.currentTarget as HTMLElement).focus()
                }}
            >
                <SheetTitle className="sr-only">{title}</SheetTitle>
                <SheetClose
                    aria-label={closeLabel}
                    className="relative mt-4 mr-[3px] mb-3 self-end transition-colors after:absolute after:-inset-3 hover:text-primary"
                >
                    <XIcon size={24} aria-hidden="true" />
                </SheetClose>

                <nav aria-label={label} className="mb-6">
                    <ul>
                        {items.map(({ label, href, submenu }) => (
                            <li key={label}>
                                <a
                                    href={href}
                                    aria-current={
                                        href === currentPath
                                            ? "page"
                                            : undefined
                                    }
                                    className={cn(
                                        linkClass,
                                        "aria-[current=page]:text-primary"
                                    )}
                                >
                                    {label}
                                </a>
                                {submenu && (
                                    <ul className="pl-4">
                                        {submenu.map((item) => (
                                            <li key={item.label}>
                                                <a
                                                    href={item.href}
                                                    aria-current={
                                                        item.href ===
                                                        currentPath
                                                            ? "page"
                                                            : undefined
                                                    }
                                                    className={cn(
                                                        linkClass,
                                                        "aria-[current=page]:text-primary"
                                                    )}
                                                >
                                                    {item.label}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </li>
                        ))}
                    </ul>
                </nav>

                <a
                    href={quote.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(buttonVariants({ size: "block" }), "mt-auto")}
                >
                    {quote.label}
                </a>
            </SheetContent>
        </Sheet>
    )
}
