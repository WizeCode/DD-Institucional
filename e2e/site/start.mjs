// Builds production and staging and serves both in the Workers runtime, as
// Cloudflare does, with simulated destinations for the form.
//
//   npm run e2e:site                  build and serve
//   npm run e2e:site -- --skip-build  reuse the last builds made by this script
import { spawn } from "node:child_process"
import { createWriteStream } from "node:fs"
import {
    access,
    cp,
    mkdir,
    readFile,
    rename,
    rm,
    writeFile,
} from "node:fs/promises"
import path from "node:path"
import {
    FAKE_TURNSTILE_SECRET,
    FAKE_WEBHOOK_SECRET,
    NO_EMAIL_URL,
    SITE_LOG,
    SITE_URL,
    STAGING_URL,
    STUB_URL,
    WRONG_WEBHOOK_URL,
} from "./ports.mjs"
import { startStub } from "./stub.mjs"

const BUILD_OUTPUT = ".cloudflare/output"
const WORKER_CONFIG = `${BUILD_OUTPUT}/v1/workers/default/worker.config.json`
/** Every build writes to the same place, so the suite moves its own here. */
const PRODUCTION_ROOT = ".cloudflare/e2e/production"
const STAGING_ROOT = ".cloudflare/e2e/staging"
const NO_EMAIL_ROOT = ".cloudflare/e2e/no-email"
const WRONG_WEBHOOK_ROOT = ".cloudflare/e2e/wrong-webhook"
const env = {
    ...process.env,
    NODE_ENV: "production",
    // Public test key; the widget itself is simulated by each test.
    TURNSTILE_SITE_KEY: "1x00000000000000000000AA",
}
const skipBuild =
    process.argv.includes("--skip-build") || !!process.env.E2E_SKIP_BUILD

/** What the site writes, for the tests that look for data of a Lead in it. */
await mkdir(path.dirname(SITE_LOG), { recursive: true })
const siteLog = createWriteStream(SITE_LOG)

const children = []
function stop(code) {
    for (const child of children) child.kill()
    process.exit(code)
}
process.on("SIGINT", () => stop(0))
process.on("SIGTERM", () => stop(0))

function run(args, extraEnv = {}) {
    const child = spawn(process.execPath, args, {
        env: { ...env, ...extraEnv },
        stdio: ["ignore", "pipe", "pipe"],
    })
    for (const output of ["stdout", "stderr"]) {
        child[output].pipe(process[output], { end: false })
        child[output].pipe(siteLog, { end: false })
    }
    children.push(child)
    return child
}

/** Any answer will do: which pages exist is for the tests to say. */
async function waitFor(url) {
    for (let attempt = 0; attempt < 120; attempt++) {
        if (await fetch(url).catch(() => null)) return
        await new Promise((done) => setTimeout(done, 250))
    }
    throw new Error(`${url} não respondeu`)
}

async function build(root, { isPreview }) {
    const child = run(["node_modules/astro/bin/astro.mjs", "build"], {
        CLOUDFLARE_PREVIEW_BUILD: String(isPreview),
    })
    if ((await new Promise((done) => child.on("exit", done))) !== 0) stop(1)
    await rm(root, { recursive: true, force: true })
    await mkdir(`${root}/.cloudflare`, { recursive: true })
    await rename(BUILD_OUTPUT, `${root}/${BUILD_OUTPUT}`)
}

/**
 * Puts the simulated destinations in the configuration of a build, where the
 * account keeps the real ones.
 */
async function configure(root, { webhook, email = {} }) {
    const file = `${root}/${WORKER_CONFIG}`
    const config = JSON.parse(await readFile(file, "utf8"))
    for (const [name, value] of Object.entries({
        N8N_WEBHOOK_URL: webhook,
        N8N_WEBHOOK_SECRET: FAKE_WEBHOOK_SECRET,
        TURNSTILE_SECRET_KEY: FAKE_TURNSTILE_SECRET,
        TURNSTILE_VERIFY_URL: `${STUB_URL}/siteverify`,
        BACKUP_EMAIL_FROM: "site@example.com",
        BACKUP_EMAIL_TO: "backup@example.com",
    }))
        config.env[name] = { type: "text", value }
    Object.assign(config.env.EMAIL, email)
    await writeFile(file, JSON.stringify(config))
}

async function serve(url, root) {
    run(["e2e/site/preview.mjs", url, root]).on("exit", () => {
        console.error(`[e2e] o site em ${url} parou`)
        stop(1)
    })
    await waitFor(url)
}

if (skipBuild) {
    await access(`${PRODUCTION_ROOT}/${BUILD_OUTPUT}`)
    await access(`${STAGING_ROOT}/${BUILD_OUTPUT}`)
} else {
    await build(STAGING_ROOT, { isPreview: true })
    await build(PRODUCTION_ROOT, { isPreview: false })
}
const PRODUCTION_WEBHOOK = `${STUB_URL}/webhook`
const STAGING_WEBHOOK = `${STUB_URL}/webhook/staging`

await startStub(STUB_URL)
for (const root of [NO_EMAIL_ROOT, WRONG_WEBHOOK_ROOT]) {
    await rm(root, { recursive: true, force: true })
    await cp(
        `${PRODUCTION_ROOT}/${BUILD_OUTPUT}`,
        `${root}/${BUILD_OUTPUT}`,
        { recursive: true }
    )
}
await configure(STAGING_ROOT, { webhook: STAGING_WEBHOOK })
await configure(PRODUCTION_ROOT, { webhook: PRODUCTION_WEBHOOK })
await configure(NO_EMAIL_ROOT, {
    webhook: PRODUCTION_WEBHOOK,
    email: { destinationAddress: "another-mailbox@example.com" },
})
await configure(WRONG_WEBHOOK_ROOT, { webhook: STAGING_WEBHOOK })
// One at a time: together, they fight for the same debugger port.
await serve(STAGING_URL, STAGING_ROOT)
await serve(NO_EMAIL_URL, NO_EMAIL_ROOT)
await serve(WRONG_WEBHOOK_URL, WRONG_WEBHOOK_ROOT)
// Last: `run.mjs` takes this address answering as everything being ready.
await serve(SITE_URL, PRODUCTION_ROOT)
console.log(`[e2e] pronto: produção ${SITE_URL}, homologação ${STAGING_URL}`)
process.send?.("ready")
