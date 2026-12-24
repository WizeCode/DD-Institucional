// Builds the site and serves it in the Workers runtime, as Cloudflare does.
//
//   npm run e2e:site                  build and serve
//   npm run e2e:site -- --skip-build  reuse the last build
import { spawn } from "node:child_process"
import { access } from "node:fs/promises"
import { SITE_URL } from "./ports.mjs"

const BUILD_OUTPUT = ".cloudflare/output/v1/config.json"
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

function run(args) {
    const child = spawn(process.execPath, args, {
        env,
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

if (skipBuild) await access(BUILD_OUTPUT)
else {
    const build = run(["node_modules/astro/bin/astro.mjs", "build"])
    if ((await new Promise((done) => build.on("exit", done))) !== 0) stop(1)
}
run(["e2e/site/preview.mjs", SITE_URL]).on("exit", () => {
    console.error(`[e2e] o site em ${SITE_URL} parou`)
    stop(1)
})
await waitFor(SITE_URL)
console.log(`[e2e] pronto: ${SITE_URL}`)
process.send?.("ready")
