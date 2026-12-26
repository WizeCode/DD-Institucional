import { readFile } from "node:fs/promises"
import type { Locator } from "@playwright/test"
import { expected, type Difference } from "../contract/differences"
import { expect } from "./test"

/** One line per block of text, without the spacing of the markup. */
const normalize = (text: string) =>
    text
        .split("\n")
        .map((line) => line.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join("\n")

/**
 * Compares what the visitor reads, word for word, with the text taken from the
 * WordPress site. Only the declared differences are accepted, and one that no
 * longer matches the reference fails.
 */
export async function expectReferenceText(
    element: Locator,
    reference: string,
    differences: Difference[] = []
) {
    const file = `e2e/snapshots/text/${reference}.txt`
    let text = normalize(await readFile(file, "utf8"))
    for (const difference of differences) {
        expect(text, `diferença sem uso em ${file}`).toContain(
            difference.before
        )
        text = text.replace(difference.before, () => expected(difference))
    }
    expect(normalize(await element.innerText())).toBe(normalize(text))
}
