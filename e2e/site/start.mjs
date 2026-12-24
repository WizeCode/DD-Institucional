// Builds production and staging and serves both in the Workers runtime, as
// Cloudflare does.
//
//   npm run e2e:site                  build and serve
//   npm run e2e:site -- --skip-build  reuse the last builds made by this script
import { spawn } from "node:child_process"
import { access, mkdir, rename, rm } from "node:fs/promises"
import { SITE_URL, STAGING_URL } from "./ports.mjs"

const BUILD_OUTPUT = ".cloudflare/output"
/** Every build writes to the same place, so the suite moves its own here. */
const PRODUCTION_ROOT = ".cloudflare/e2e/production"
const STAGING_ROOT = ".cloudflare/e2e/staging"
const env = { ...process.env, NODE_ENV: "production" }
const skipBuild =
    process.argv.includes("--skip-build") || !!process.env.E2E_SKIP_BUILD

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
        stdio: ["ignore", "inherit", "inherit"],
    })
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
await serve(STAGING_URL, STAGING_ROOT)
// Last: `run.mjs` takes this address answering as everything being ready.
await serve(SITE_URL, PRODUCTION_ROOT)
console.log(`[e2e] pronto: produção ${SITE_URL}, homologação ${STAGING_URL}`)
process.send?.("ready")
