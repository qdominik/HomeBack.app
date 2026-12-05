import { expect, test, type Page } from "@playwright/test";
import { registerAndCreateHousehold } from "./support/auth";

const defaultVisibleKeys = [
  "recent-items",
  "expiring-items",
  "category-count",
  "activity",
  "rooms",
] as const;

async function personalizationOrder(page: Page): Promise<string[]> {
  return page
    .getByRole("list", {
      name: "Kolejność i widoczność kart Dashboardu",
      exact: true,
    })
    .locator("li")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-module-key") ?? ""),
    );
}

async function dashboardOrder(page: Page): Promise<string[]> {
  return page
    .locator("[data-dashboard-module]")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-dashboard-module") ?? ""),
    );
}

test.describe("Dashboard card order personalization", () => {
  test("reorder persists after reload and can be restored to default", async ({
    page,
  }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order");
    await page.goto("/settings?tab=dashboard-personalization");

    const initialOrder = await personalizationOrder(page);
    expect(initialOrder.slice(0, 2)).toEqual(["recent-items", "expiring-items"]);

    // Move the second module up with the accessible move button.
    await page
      .getByRole("button", {
        name: "Przenieś w górę: Terminy ważności",
        exact: true,
      })
      .click();

    const reordered = await personalizationOrder(page);
    expect(reordered.slice(0, 2)).toEqual(["expiring-items", "recent-items"]);

    await page.getByRole("button", { name: "Zapisz widok", exact: true }).click();
    await expect(page).toHaveURL(/status=dashboard_preferences_saved/);

    // Dashboard reflects the personalized order for visible cards.
    await page.goto("/dashboard");
    await expect(page.locator("[data-dashboard-module]").first()).toHaveAttribute(
      "data-dashboard-module",
      "expiring-items",
    );
    expect(await dashboardOrder(page)).toEqual(
      reordered.filter((key) =>
        (defaultVisibleKeys as readonly string[]).includes(key),
      ),
    );

    // Reload and re-login: order survives a fresh session.
    await page.reload();
    expect(await dashboardOrder(page)).toEqual(
      reordered.filter((key) =>
        (defaultVisibleKeys as readonly string[]).includes(key),
      ),
    );

    await page.goto("/settings?tab=dashboard-personalization");
    expect(await personalizationOrder(page)).toEqual(reordered);

    // Restore default order.
    await page
      .getByRole("button", {
        name: "Przywróć domyślną kolejność",
        exact: true,
      })
      .click();
    await page.getByRole("button", { name: "Zapisz widok", exact: true }).click();
    await expect(page).toHaveURL(/status=dashboard_preferences_saved/);

    await page.goto("/dashboard");
    expect(await dashboardOrder(page)).toEqual([...defaultVisibleKeys]);
  });

  test("keyboard arrows reorder the focused row", async ({ page }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order-keyboard");
    await page.goto("/settings?tab=dashboard-personalization");

    const list = page.getByRole("list", {
      name: "Kolejność i widoczność kart Dashboardu",
      exact: true,
    });
    const initialOrder = await personalizationOrder(page);

    await list.locator("li").first().focus();
    await page.keyboard.press("ArrowDown");

    const reordered = await personalizationOrder(page);
    expect(reordered[0]).toBe(initialOrder[1]);
    expect(reordered[1]).toBe(initialOrder[0]);
    await expect(list.locator("li").nth(1)).toBeFocused();
  });

  test("hiding a card keeps its remembered position", async ({ page }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order-hidden");
    await page.goto("/settings?tab=dashboard-personalization");

    // Move rooms above activity, then hide activity.
    await page
      .getByRole("button", { name: "Przenieś w górę: Pomieszczenia", exact: true })
      .click();
    await page
      .getByRole("checkbox", { name: "Ostatnia aktywność", exact: true })
      .uncheck();
    await page.getByRole("button", { name: "Zapisz widok", exact: true }).click();
    await expect(page).toHaveURL(/status=dashboard_preferences_saved/);

    await page.goto("/dashboard");
    const visibleAfterHide = await dashboardOrder(page);
    expect(visibleAfterHide).not.toContain("activity");

    // Re-enable the card: it returns to its remembered slot, above category-count.
    await page.goto("/settings?tab=dashboard-personalization");
    await page
      .getByRole("checkbox", { name: "Ostatnia aktywność", exact: true })
      .check();
    await page.getByRole("button", { name: "Zapisz widok", exact: true }).click();
    await expect(page).toHaveURL(/status=dashboard_preferences_saved/);

    await page.goto("/dashboard");
    const visibleAfterRestore = await dashboardOrder(page);
    const roomsIndex = visibleAfterRestore.indexOf("rooms");
    const activityIndex = visibleAfterRestore.indexOf("activity");
    expect(roomsIndex).toBeGreaterThanOrEqual(0);
    expect(activityIndex).toBeGreaterThanOrEqual(0);
    expect(activityIndex).toBe(roomsIndex + 1);
  });
});
