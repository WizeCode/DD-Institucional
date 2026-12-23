import { cva } from "class-variance-authority"

/** Look of the site's buttons. Used by `ButtonLink` and by the islands. */
const buttonVariants = cva(
    "inline-flex items-center justify-center rounded-xl border-2 border-transparent bg-primary px-6 py-2 text-base leading-[1.4] font-bold whitespace-nowrap text-primary-foreground transition duration-250 ease-in-out hover:scale-105 hover:shadow-[0_15px_25px_-7px_rgb(0_0_0/0.1)]",
    {
        variants: {
            size: {
                default: "",
                block: "w-full border-0 leading-6",
            },
        },
        defaultVariants: { size: "default" },
    }
)

export { buttonVariants }
