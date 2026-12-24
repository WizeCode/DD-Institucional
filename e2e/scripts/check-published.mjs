// Checks what only exists at the real address: the zone and the published
// files. Behavior is covered by the suite. Reads only.
//
// Run by hand after Workers Builds publishes, on the commit it published: the
// local build is what the address is compared with.
//
//   npm run check:staging
import { createHash } from "node:crypto"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"

const BUILD = ".cloudflare/output/v1/workers/default/assets"
const [base] = process.argv.slice(2)
if (!base) throw new Error("Informe o endereço publicado.")

/**
 * Only production may be indexed. Decided by the address, not by the build: a
 * build that lost the header must not pass.
 */
const blocked = new URL(base).hostname !== "www.derivadaengenharia.com"

/** Read by the Worker, never served. */
const RULES = ["_headers", "_redirects"]
const MISSING = "/endereco-que-nao-existe"

/**
 * What the zone adds to the published files. Both sides go through the same
 * rules, so only real differences remain.
 */
const NOISE = {
    ".html": [
        // Bot traps and JavaScript detections of the zone.
        /<a href="[^"]*\/cdn-cgi\/content\?id=[^>]*>\s*<\/a>/g,
        /<script>\(function\(\)\{function c\(\)(?:(?!<\/script>)[\s\S])*?__CF\$cv\$params(?:(?!<\/script>)[\s\S])*<\/script>/g,
        // Web Analytics, installed by the zone.
        /(?:<!-- Cloudflare Web Analytics -->)?<script[^>]*static\.cloudflareinsights\.com[^>]*><\/script>(?:<!-- End Cloudflare Web Analytics -->)?/g,
    ],
}

function fingerprint(name, bytes) {
    const rules = NOISE[path.extname(name)]
    const content = rules
        ? rules.reduce(
              (text, noise) => text.replace(noise, ""),
              bytes.toString("utf8")
          )
        : bytes
    return createHash("sha256").update(content).digest("hex")
}

/** Address the Worker serves this published file at. */
function address(file) {
    if (file === "index.html") return "/"
    if (file === "404.html") return MISSING
    return encodeURI(`/${file.replace(/\.html$/, "")}`)
}

const get = (url) =>
    fetch(new URL(url, base), {
        redirect: "manual",
        signal: AbortSignal.timeout(30_000),
    })

const read = (file) => readFile(path.join(BUILD, file), "utf8")

/** Hashed files are left out: the pages that point to them change with them. */
async function publishedFiles() {
    const entries = await readdir(BUILD, {
        recursive: true,
        withFileTypes: true,
    })
    return entries
        .filter((entry) => entry.isFile())
        .map((entry) =>
            path.relative(BUILD, path.join(entry.parentPath, entry.name))
        )
        .filter((file) => !file.startsWith("_astro") && !RULES.includes(file))
}

function checkIndexing(url, response, problems) {
    const noindex = !!response.headers.get("x-robots-tag")?.includes("noindex")
    if (noindex !== blocked)
        problems.push(`${url}: ${noindex ? "com" : "sem"} noindex`)
}

async function compareFile(file, problems) {
    const url = address(file)
    const response = await get(url)
    const live = Buffer.from(await response.arrayBuffer())
    checkIndexing(url, response, problems)
    const status = file === "404.html" ? 404 : 200
    if (response.status !== status)
        return problems.push(`${url}: status ${response.status}`)
    if (
        file.endsWith(".html") &&
        /rocket-loader|email-decode|cdn-cgi\/l\/email/.test(live)
    )
        problems.push(`${url}: a Cloudflare alterou o HTML`)
    const local = await readFile(path.join(BUILD, file))
    if (fingerprint(file, live) !== fingerprint(file, local))
        problems.push(`${url}: não é a versão deste build`)
}

async function compareRedirects(problems) {
    const rules = (await read("_redirects")).split("\n").filter(Boolean)
    for (const rule of rules) {
        const [from, to, status] = rule.split(/\s+/)
        const response = await get(from)
        checkIndexing(from, response, problems)
        const location = response.headers.get("location")
        if (
            response.status !== Number(status) ||
            !location ||
            new URL(location, base).pathname !== to
        )
            problems.push(`${from}: ${response.status} ${location}`)
    }
}

/** Made by code, which `_headers` does not reach. A GET sends no form. */
async function checkFormRoute(problems) {
    const url = "/api/contato"
    const response = await get(url)
    checkIndexing(url, response, problems)
    if (response.status !== 405)
        problems.push(`${url}: status ${response.status}`)
}

async function check() {
    const problems = []
    const queue = await publishedFiles()
    // A few at a time: the zone may challenge a burst.
    await Promise.all(
        Array.from({ length: 6 }, async () => {
            for (let file = queue.pop(); file; file = queue.pop())
                await compareFile(file, problems)
        })
    )
    await compareRedirects(problems)
    await checkFormRoute(problems)
    return problems.sort()
}

// A new version takes a few seconds to reach every location.
for (let attempt = 1; ; attempt++) {
    const problems = await check().catch((error) => [
        `${error}${error.cause ? ` (${error.cause})` : ""}`,
    ])
    if (!problems.length) break
    if (attempt === 6) {
        console.error(problems.join("\n"))
        process.exit(1)
    }
    await new Promise((done) => setTimeout(done, 10_000))
}
console.log(`${base} está no ar com este build.`)
