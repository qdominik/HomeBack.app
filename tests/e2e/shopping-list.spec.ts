import { expect, test } from "@playwright/test";
import { registerAndCreateHousehold } from "./support/auth";

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test("SF-01: shared shopping list, bulk assignment, touch move and recovery", async ({ page }) => {
  await registerAndCreateHousehold(page, "sf01");
  await expect(page.getByRole("link", { name: "Otwórz listę zakupów" })).toBeVisible();
  await page.getByRole("link", { name: "Otwórz listę zakupów" }).click();
  const buy = (name: string) => page.getByRole("button", { name: "Oznacz jako kupione · " + name, exact: true });
  const group = (name: string) => page.getByRole("region", { name, exact: true });
  for (const name of ["Chleb", "Mleko", "Ryż", "Herbata"]) {
    await page.getByRole("textbox", { name: "Nazwa produktu" }).fill(name);
    await page.getByRole("button", { name: "Dodaj", exact: true }).click();
    await expect(buy(name)).toBeVisible();
  }
  await buy("Ryż").tap();
  const purchased = page.getByRole("button", { name: "Kupione · 1" });
  await expect(purchased).toHaveAttribute("aria-expanded", "false");
  for (const store of ["Lidl", "Biedronka"]) {
    await page.getByRole("button", { name: "+ Dodaj listę / sklep" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("textbox", { name: "Nazwa sklepu" }).fill(store);
    await dialog.getByRole("button", { name: "Dodaj", exact: true }).click();
    await expect(group(store)).toBeVisible();
  }
  await page.getByRole("button", { name: "Zaznacz", exact: true }).click();
  for (const name of ["Chleb", "Mleko"]) {
    await page.getByRole("button", { name: "Zaznacz · " + name, exact: true }).click();
  }
  await page.getByRole("button", { name: "Organizuj" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Lidl", exact: true }).click();
  await expect(group("Lidl").getByText("Chleb", { exact: true })).toBeVisible();
  await expect(group("Bez sklepu").getByText("Herbata", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Opcje produktu · Chleb" }).click();
  await page.getByRole("button", { name: "Przenieś do sklepu" }).press("Enter");
  await page.getByRole("dialog").getByRole("button", { name: "Biedronka" }).press("Enter");
  await expect(group("Biedronka").getByText("Chleb", { exact: true })).toBeVisible();

  const source = buy("Mleko");
  const target = group("Biedronka").getByRole("button", { name: /Biedronka 1/ });
  await target.scrollIntoViewIfNeeded();
  const from = await source.boundingBox();
  const to = await target.boundingBox();
  if (!from || !to) throw new Error("Missing shopping drag target");
  const touch = await page.context().newCDPSession(page);
  const x = from.x + from.width / 2;
  const y = from.y + from.height / 2;
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
  await expect(source).toHaveAttribute("data-held", "true");
  await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y + 12 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchMove",
    touchPoints: [{ x: to.x + to.width / 2, y: to.y + to.height / 2 }] });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await touch.detach();
  await expect(group("Biedronka").getByText("Mleko", { exact: true })).toBeVisible();
  await page.reload();
  await purchased.click();
  await page.getByRole("button", { name: "Przywróć · Ryż" }).click();
  await expect(group("Bez sklepu").getByText("Ryż", { exact: true })).toHaveCount(1);
  await expect(purchased).toHaveCount(0);
  await expect(group("Biedronka").getByText("Chleb", { exact: true })).toBeVisible();
  await expect(group("Biedronka").getByText("Mleko", { exact: true })).toBeVisible();

  await buy("Mleko").tap();
  await page.getByRole("button", { name: "Cofnij" }).click();
  await expect(group("Biedronka").getByText("Mleko", { exact: true })).toBeVisible();
  await page.goto("/dashboard");
  await expect(page.locator('[data-dashboard-module="shopping-list"]')).toContainText("Do kupienia · 4");
});
