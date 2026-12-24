// Runs the suite, whole or in parts. See docs/TESTING.md.
//
//   node e2e/scripts/run.mjs [pages] [forms] [interaction] [-- playwright args]
import { fork, spawn } from "node:child_process"
import { openSync } from "node:fs"
import { mkdir } from "node:fs/promises"
import { SITE_URL } from "../site/ports.mjs"

const SITE_LOG = "test-results/site.log"
const GROUPS = ["pages", "forms", "interaction"]
const separator = process.argv.indexOf("--")
const own = process.argv.slice(2, separator === -1 ? undefined : separator)
const extra = separator === -1 ? [] : process.argv.slice(separator + 1)
const unknown = own.filter((name) => !GROUPS.includes(name))
if (unknown.length) throw new Error(`Grupo desconhecido: ${unknown.join(", ")}`)
const groups = own.length ? own : GROUPS

/** Starts the local site unless `npm run e2e:site` is already serving it. */
async function ensureSite() {
    if (process.env.E2E_BASE_URL) return null
    if (await fetch(SITE_URL).catch(() => null)) {
        console.log(`Usando o site já aberto em ${SITE_URL}, sem novo build.`)
        return null
    }
    await mkdir("test-results", { recursive: true })
    const log = openSync(SITE_LOG, "w")
    const site = fork("e2e/site/start.mjs", {
        stdio: ["ignore", log, log, "ipc"],
    })
    await new Promise((ready, fail) => {
        site.once("message", ready)
        site.once("exit", () =>
            fail(new Error(`O site local não subiu. Veja ${SITE_LOG}`))
        )
    })
    return site
}

const site = await ensureSite()
const tests = spawn(
    process.execPath,
    [
        "node_modules/@playwright/test/cli.js",
        "test",
        ...groups.map((name) => `--project=${name}`),
        ...extra,
    ],
    { stdio: "inherit" }
)
const code = await new Promise((done) => tests.on("exit", done))
site?.kill()
process.exit(code ?? 1)
