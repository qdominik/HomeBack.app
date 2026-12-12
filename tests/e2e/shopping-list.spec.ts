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

test("SF-01: name an unassigned group in place, edit and combine without duplicates", async ({ page }) => {
  await registerAndCreateHousehold(page, "sf01-name");
  await page.getByRole("link", { name: "Otwórz listę zakupów" }).click();
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  const group = (name: string) => page.getByRole("region", { name, exact: true });
  const field = page.getByRole("textbox", { name: "Nazwa listy lub sklepu" });
  async function add(name: string) {
    await page.getByRole("textbox", { name: "Nazwa produktu" }).fill(name);
    await button("Dodaj").click();
    await expect(button("Oznacz jako kupione · " + name)).toBeVisible();
  }
  await add("Chleb");
  await button("Nadaj nazwę").tap();
  await expect(field).toBeFocused();
  await field.fill("   ");
  await expect(button("Zapisz")).toBeDisabled();
  await field.press("Escape");
  await expect(button("Nadaj nazwę")).toBeFocused();
  await expect(group("Bez sklepu")).toContainText("Chleb");

  await add("Mleko");
  await add("Ryż");
  await button("Oznacz jako kupione · Ryż").tap();
  await expect(button("Kupione · 1")).toBeVisible();
  await button("Nadaj nazwę").tap();
  await field.fill("bez sklepu");
  await field.press("Enter");
  await expect(page.getByRole("alert").filter({ hasText: "Wpisz inną nazwę" })).toBeVisible();
  await field.fill("  Na weekend  ");
  await field.press("Enter");
  await expect(group("Na weekend").getByRole("listitem")).toHaveCount(2);
  await expect(group("Bez sklepu")).toHaveCount(0);
  await expect(button("Edytuj nazwę · Na weekend")).toBeFocused();
  await button("Edytuj nazwę · Na weekend").tap();
  await expect(field).toHaveValue("Na weekend");
  await field.fill("Lidl");
  await button("Zapisz").tap();
  await expect(group("Lidl")).toContainText("Chleb");
  await expect(group("Na weekend")).toHaveCount(0);

  await add("Herbata");
  await button("Nadaj nazwę").tap();
  await field.fill("lIdL");
  await expect(page.getByRole("status")).toContainText("Produkty trafią do istniejącej listy Lidl");
  await button("Połącz").tap();
  await expect(group("Lidl").getByRole("listitem")).toHaveCount(3);
  await page.reload();
  await expect(group("Lidl").getByRole("listitem")).toHaveCount(3);
  await expect(group("Bez sklepu")).toHaveCount(0);
  await button("Kupione · 1").click();
  await button("Przywróć · Ryż").click();
  await expect(group("Bez sklepu")).toContainText("Ryż");
  await expect(group("Lidl").getByRole("listitem")).toHaveCount(3);
});

test("SF-01: compact toolbar and confirmed deletion in both states", async ({ page }) => {
  await registerAndCreateHousehold(page, "sf01-delete");
  await page.getByRole("link", { name: "Otwórz listę zakupów" }).click();
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  for (const name of ["Sok", "Ser"]) {
    await page.getByRole("textbox", { name: "Nazwa produktu" }).fill(name);
    await button("Dodaj").click();
    await expect(button("Oznacz jako kupione · " + name)).toBeVisible();
  }
  await page.setViewportSize({ width: 320, height: 740 });
  const actions = ["+ Dodaj listę / sklep", "Zaznacz", "Organizuj", "Zwiń wszystkie sekcje"];
  const boxes = await Promise.all(actions.map(name => button(name).boundingBox()));
  for (const box of boxes) {
    expect(Math.abs((box?.y ?? 0) + (box?.height ?? 0) / 2 - ((boxes[0]?.y ?? 0) + (boxes[0]?.height ?? 0) / 2))).toBeLessThan(2);
    expect(box?.width).toBeGreaterThanOrEqual(44);
  }
  await button("Oznacz jako kupione · Ser").tap();
  const purchased = button("Kupione · 1");
  await expect(purchased).toContainText("▸");
  await purchased.tap();
  await expect(purchased).toContainText("▾");
  await button("Usuń produkt · Ser").tap();
  await button("Anuluj").tap();
  await expect(button("Przywróć · Ser")).toBeVisible();
  await button("Usuń produkt · Ser").tap();
  await button("Usuń produkt").tap();
  await expect(purchased).toHaveCount(0);
  await button("Opcje produktu · Sok").tap();
  await button("Usuń produkt").tap();
  await expect(page.getByRole("dialog")).toContainText("Trwale usunąć");
  await button("Usuń produkt").tap();
  await expect(button("Oznacz jako kupione · Sok")).toHaveCount(0);
  await page.reload();
  await expect(button("Dodaj")).toBeVisible();
  await expect(button("Oznacz jako kupione · Sok")).toHaveCount(0);
  await expect(purchased).toHaveCount(0);
});
