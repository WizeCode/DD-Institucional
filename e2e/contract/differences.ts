import { test } from "@playwright/test"

export interface Difference<T = string> {
    /** Why the value changed, and where that was decided. */
    reason: string
    /** The WordPress site, which the references were taken from. */
    before: T
    /** What this site does, on purpose. */
    after: T
}

/** Value expected from the site; the report shows the difference was used. */
export function expected<T>({ reason, after }: Difference<T>): T {
    test.info().annotations.push({
        type: "expected-difference",
        description: reason,
    })
    return after
}
