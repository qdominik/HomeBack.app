import { defineConfig, devices } from "@playwright/test";
import { resolve } from "node:path";

export default defineConfig({
  testDir: ".",
  testMatch: "security-probe.spec.ts",
  reporter: [["json", { outputFile: resolve(process.cwd(), "test-results/e2e-results.json") }]],
  retries: 0,
  workers: 1,
  use: { ...devices["Desktop Chrome"], trace: "retain-on-failure" },
});
