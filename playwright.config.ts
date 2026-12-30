import { defineConfig, devices } from "@playwright/test";

const port = process.env.E2E_PORT ?? "3001";
const baseURL = `http://127.0.0.1:${port}`;
const siteURL = process.env.NEXT_PUBLIC_SITE_URL ?? baseURL;
const productionBundle = process.env.E2E_PRODUCTION_BUNDLE === "1";
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";

export default defineConfig({
  testDir: "./tests/e2e",
  testMatch: [
    "appearance-contrast.spec.ts",
    "weather-appearance.spec.ts",
    "item-photo-recovery.spec.ts",
    "auth-regression.spec.ts",
    "mobile-navigation.spec.ts",
    "dashboard-item-search.spec.ts",
    "item-search-filters.spec.ts",
    "item-filter-navigation.spec.ts",
    "item-filter-lifecycle.spec.ts",
    "dashboard-widgets-regression.spec.ts",
    "dashboard-card-order.spec.ts",
    "shopping-list.spec.ts",
    "icon-catalog-locales.spec.ts",
    "m4d8-location-lifecycle.spec.ts",
    "roles-invites.spec.ts",
    "roles-invites-disabled.spec.ts",
  ],
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI
    ? [["github"], ["json", { outputFile: "test-results/e2e-results.json" }]]
    : "list",
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  use: {
    baseURL,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },
  webServer: {
    command: productionBundle
      ? `${npmCommand} run start -- --hostname 127.0.0.1 --port ${port}`
      : `${npmCommand} run dev -- --hostname 127.0.0.1 --port ${port}`,
    env: {
      APP_BASE_URL: baseURL,
      E2E_SMTP_MOCK: "true",
      NEXT_PUBLIC_SITE_URL: siteURL,
      HOUSEHOLD_INVITATIONS_ENABLED:
        process.env.HOUSEHOLD_INVITATIONS_ENABLED ?? "true",
      INVITATION_EMAIL_TRANSPORT: "mailpit",
    },
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
