import { expect, test } from "@playwright/test";

test("synthetic diagnostic failure", async ({ page }) => {
  await page.route("http://example.test/**", (route) => route.fulfill({ status: 200, body: "Synthetic diagnostic probe" }));
  await page.goto("http://example.test/auth/confirm?code=SYNTHETIC_PROBE_ONLY");
  expect(false, "Intentional synthetic failure for artifact gate").toBe(true);
});
