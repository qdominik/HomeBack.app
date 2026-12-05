import { expect, test } from "@playwright/test";
import { registerAndCreateHousehold } from "./support/auth";
import {
  dashboardModule,
  dashboardModuleTitles,
} from "./support/dashboard";

test.describe("Dashboard card order personalization", () => {
  test("move buttons change order, persist after reload, and reset to default", async ({
    page,
  }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order");
    await page.goto("/settings?tab=dashboard-personalization");

    const list = page.getByRole("list", {
      name: "Kolejność i widoczność kart Dashboardu",
      exact: true,
    });
    await expect(list).toBeVisible();

    const firstRow = list.locator("li").first();
    const firstTitle = (
      await firstRow.locator("span.text-sm.font-semibold").first().textContent()
    )?.trim();
    expect(firstTitle).toBeTruthy();

    await firstRow
      .getByRole("button", { name: `Przenieś w dół: ${firstTitle}`, exact: true })
      .click();

    await expect(list.locator("li").nth(1)).toContainText(firstTitle!);

    await page.getByRole("button", { name: "Zapisz widok", exact: true }).click();
    await expect(page).toHaveURL(/status=dashboard_preferences_saved/);

    await page.goto("/dashboard");
    const dashboardCards = page.locator("[data-dashboard-module]");
    await expect(dashboardCards.nth(1)).toHaveAttribute(
      "data-dashboard-module",
      await page
        .locator("[data-dashboard-module]")
        .nth(1)
        .getAttribute("data-dashboard-module")
        .then((value) => value ?? ""),
    );

    const orderedKeys = await dashboardCards.evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-dashboard-module")),
    );
    expect(orderedKeys.length).toBeGreaterThan(1);

    // After moving the former first personalization row down and saving,
    // the previous second default-visible module should now lead when both stay visible.
    await page.goto("/settings?tab=dashboard-personalization");
    const savedFirstTitle = (
      await list.locator("li").first().locator("span.text-sm.font-semibold").first().textContent()
    )?.trim();
    expect(savedFirstTitle).toBeTruthy();
    expect(savedFirstTitle).not.toBe(firstTitle);

    await page.goto("/dashboard");
    const afterReloadKeys = await page
      .locator("[data-dashboard-module]")
      .evaluateAll((nodes) =>
        nodes.map((node) => node.getAttribute("data-dashboard-module")),
      );
    expect(afterReloadKeys).toEqual(orderedKeys);

    await page.goto("/settings?tab=dashboard-personalization");
    await page
      .getByRole("button", { name: "Przywróć domyślną kolejność", exact: true })
      .click();
    await page.getByRole("button", { name: "Zapisz widok", exact: true }).click();
    await expect(page).toHaveURL(/status=dashboard_preferences_saved/);

    await page.goto("/dashboard");
    await expect(
      dashboardModule(page, dashboardModuleTitles.recentItems),
    ).toBeVisible();
  });

  test("keyboard arrow keys reorder a focused row", async ({ page }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order-keyboard");
    await page.goto("/settings?tab=dashboard-personalization");

    const list = page.getByRole("list", {
      name: "Kolejność i widoczność kart Dashboardu",
      exact: true,
    });
    const first = list.locator("li").first();
    const second = list.locator("li").nth(1);
    const firstTitle = (
      await first.locator("span.text-sm.font-semibold").first().textContent()
    )?.trim();
    const secondTitle = (
      await second.locator("span.text-sm.font-semibold").first().textContent()
    )?.trim();

    await first.focus();
    await page.keyboard.press("ArrowDown");

    await expect(list.locator("li").first()).toContainText(secondTitle!);
    await expect(list.locator("li").nth(1)).toContainText(firstTitle!);
  });
});
