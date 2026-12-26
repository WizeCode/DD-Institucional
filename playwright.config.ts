import { defineConfig, devices } from "@playwright/test"
import { baseURL } from "./e2e/support/env"

/** The one test suite of the project: see docs/TESTING.md. */
export default defineConfig({
    testDir: "./e2e/tests",
    outputDir: "./test-results/playwright",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    // No retries: a flaky contract is not a contract.
    retries: 0,
    workers: process.env.E2E_WORKERS ? Number(process.env.E2E_WORKERS) : 4,
    timeout: 30_000,
    expect: { timeout: 10_000 },
    reporter: [
        ["list"],
        ["html", { open: "never", outputFolder: "playwright-report" }],
        ["./e2e/support/differences-reporter.ts"],
    ],
    use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1440, height: 900 },
        baseURL,
        locale: "pt-BR",
        timezoneId: "America/Sao_Paulo",
        trace: { mode: "retain-on-failure", screenshots: false },
    },
    projects: [
        { name: "pages", testMatch: /pages\/.*\.spec\.ts/ },
        { name: "forms", testMatch: /forms\/.*\.spec\.ts/ },
        { name: "interaction", testMatch: /interaction\/.*\.spec\.ts/ },
    ],
})
