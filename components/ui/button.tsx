import { cva } from "class-variance-authority"

/** Look of the site's buttons. Used by `ButtonLink` and by the islands. */
const buttonVariants = cva(
    "inline-flex items-center justify-center rounded-xl border-2 px-6 py-2 text-base leading-[1.4] font-bold whitespace-nowrap transition duration-250 ease-in-out",
    {
        variants: {
            variant: {
                default:
                    "border-transparent bg-primary text-primary-foreground hover:scale-105 hover:shadow-[0_15px_25px_-7px_rgb(0_0_0/0.1)]",
                // Sends the form: as on the WordPress site, solid only on hover.
                pale: "border-transparent bg-primary/85 text-primary-foreground hover:bg-primary hover:shadow-[0_15px_25px_-7px_rgb(0_0_0/0.1)]",
                // Over a dark picture: the text keeps the colour around it.
                outline: "border-primary",
                // On a white card.
                dark: "border-transparent bg-chrome text-chrome-foreground hover:bg-panel",
            },
            size: {
                default: "",
                block: "w-full border-0 leading-6",
            },
        },
        defaultVariants: { variant: "default", size: "default" },
    }
)

export { buttonVariants }
