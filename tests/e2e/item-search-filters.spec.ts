import { expect, test } from "@playwright/test";
import { itemCard, prepareDeletionDataset } from "./support/m4d8";
import { registerAndCreateHousehold } from "./support/auth";
import { expectFocusToken } from "./support/appearance";

test("UI foundation retains native keyboard filtering and responsive search fields", async ({ page }) => {
  await registerAndCreateHousehold(page, "ui-foundation");
  await page.goto("/items");
  const search = page.getByRole("searchbox", { name: "Szukaj", exact: true });
  const category = page.getByRole("combobox", { name: "Kategoria", exact: true });
  await search.focus();
  await expect(search).toBeFocused();
  await search.pressSequentially("latarka");
  await search.press("Enter");
  await expect(page).toHaveURL(/q=latarka/);
  await expect(search).toHaveValue("latarka");
  await page.getByRole("button", { name: "Filtry", exact: true }).click();
  await category.focus();
  await category.press("Home");
  await category.press("ArrowDown");
  await expect(page).toHaveURL(/category=/);
  await expect(category).not.toHaveValue("");
  await page.getByRole("link", { name: "Wyczyść filtry", exact: true }).click();
  await expect(search).toHaveValue("");
  await page.getByRole("button", { name: "Filtry", exact: true }).click();
  await expect(category).toHaveValue("");
  await page.getByRole("button", { name: "Filtry", exact: true }).click();

  for (const [name, viewport] of [
    ["desktop", { width: 1440, height: 1000 }],
    ["mobile", { width: 390, height: 844 }],
  ] as const) {
    await page.setViewportSize(viewport);
    await page.getByRole("button", { name: "Filtry", exact: true }).click();
    await expect(page.getByRole("combobox", { name: "Czas dodania", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `test-results/ui-foundation/filters-${name}.png`, fullPage: true });
    await page.getByRole("button", { name: "Filtry", exact: true }).click();
    await page.getByRole("banner").getByRole("button", { name: "Wyszukiwarka", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Wyszukiwarka", exact: true });
    const globalSearch = dialog.getByRole("searchbox", { name: "Nazwa obiektu", exact: true });
    await globalSearch.fill("latarka");
    await globalSearch.press("Enter");
    await expect(dialog.getByRole("status")).toHaveText("Nie znaleziono obiektów o tej nazwie.");
    await globalSearch.focus();
    await expect(globalSearch).toBeFocused();
    await expect(globalSearch).toHaveCSS("outline-style", "solid");
    await expect(globalSearch).toHaveCSS("outline-width", "2px");
    await expect(globalSearch).toHaveCSS("outline-offset", "2px");
    await expectFocusToken(globalSearch);
    await expect(globalSearch).toHaveCSS("box-shadow", "none");
    expect(await dialog.evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
    await dialog.screenshot({ path: `test-results/ui-foundation/search-${name}.png` });
    await page.route("**/items", async (route) => {
      if (route.request().method() === "POST" && route.request().headers()["next-action"]) await route.fulfill({ status: 500, body: "Search unavailable" });
      else await route.continue();
    });
    await globalSearch.press("Enter");
    const error = dialog.getByRole("alert");
    await expect(error).toHaveText("Nie udało się wyszukać obiektów. Spróbuj ponownie.");
    const errorId = await error.getAttribute("id");
    expect(errorId).toBeTruthy();
    expect((await globalSearch.getAttribute("aria-describedby"))?.split(" ")).toContain(errorId);
    await dialog.screenshot({ path: `test-results/ui-foundation/search-error-${name}.png` });
    await page.unroute("**/items");
    // A native search input consumes the first Escape to clear its value.
    await globalSearch.press("Escape");
    await expect(globalSearch).toHaveValue("");
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
    await expect(page.getByRole("banner").getByRole("button", { name: "Wyszukiwarka", exact: true })).toBeFocused();
  }
});

test("Items share normalized search and combine category and location filters", async ({ page }) => {
  test.setTimeout(120_000);
  const data = await prepareDeletionDataset(page, "item-filters");
  await page.goto("/items");

  const search = page.getByRole("searchbox", { name: "Szukaj", exact: true });
  const searchButton = page.getByRole("button", { name: "Szukaj", exact: true });
  const category = page.getByRole("combobox", { name: "Kategoria", exact: true });
  const furniture = page.getByRole("combobox", { name: "Mebel", exact: true });
  const more = page.getByRole("button", { name: "Filtry", exact: true });
  await expect(searchButton).toBeVisible();
  await expect(searchButton.locator("svg")).toHaveCount(1);
  const tops = await Promise.all([search, searchButton, more].map(async (locator) => (await locator.boundingBox())?.y));
  const visibleTops = tops.filter((top): top is number => top !== undefined);
  expect(Math.max(...visibleTops) - Math.min(...visibleTops)).toBeLessThanOrEqual(2);

  await search.fill("ladowarka");
  await searchButton.click();
  await expect(page).toHaveURL(/q=ladowarka/);
  await expect(itemCard(page, data.item.charger)).toBeVisible();
  await expect(itemCard(page, data.item.remote)).toHaveCount(0);

  await search.fill("Pilot do telewizora");
  await search.press("Enter");
  await expect(page).toHaveURL(/q=Pilot(\+|%20)do(\+|%20)telewizora/);
  await expect(itemCard(page, data.item.remote)).toBeVisible();
  await expect(itemCard(page, data.item.charger)).toHaveCount(0);

  await search.fill("ladowarka");
  await searchButton.click();

  await more.click();
  await category.selectOption({ label: "Elektronika" });
  await expect(page).toHaveURL(/category=/);
  await expect(page.getByLabel("Aktywne filtry")).toContainText("Elektronika");
  await expect(itemCard(page, data.item.charger)).toBeVisible();
  await search.fill("");
  await searchButton.click();
  await expect(page).toHaveURL(/category=/);
  // category is already present in the previous URL; wait for the submitted
  // query itself after the client-side navigation rather than matching that
  // unchanged parameter and reading the old URL synchronously.
  await expect.poll(() => new URL(page.url()).searchParams.get("q")).toBe("");
  await expect(page.getByLabel("Aktywne filtry")).toContainText("Elektronika");
  await expect(itemCard(page, data.item.charger)).toBeVisible();
  await more.click();
  await page.getByRole("navigation", { name: "Widok Rzeczy" }).getByRole("link", { name: data.room.salon, exact: true }).click();
  await expect(page.getByLabel("Aktywne filtry")).toContainText(data.room.salon);
  await furniture.selectOption({ label: data.furniture.chest });
  await expect(page.getByLabel("Aktywne filtry")).toContainText(data.furniture.chest);
  await expect(itemCard(page, data.item.charger)).toBeVisible();

  const morePanel = page.locator('select[name="position"]').locator("xpath=../..");
  const moreBox = await more.boundingBox();
  const morePanelBox = await morePanel.boundingBox();
  expect(morePanelBox?.y).toBeGreaterThanOrEqual((moreBox?.y ?? 0) + (moreBox?.height ?? 0));
  await expect(morePanel.getByText("Schowek", { exact: true })).toBeVisible();
  await expect(morePanel.getByText("Status", { exact: true })).toBeVisible();
  await expect(morePanel.getByText("Czas dodania", { exact: true })).toBeVisible();
  const storage = page.locator('select[name="position"]');
  await storage.selectOption({ label: `${data.room.salon} / ${data.furniture.chest} / ${data.storageSpace.upperDrawer}` });
  await expect(itemCard(page, data.item.charger)).toBeVisible();
  await expect(page.getByLabel("Aktywne filtry")).toContainText(data.storageSpace.upperDrawer);
  await page.getByRole("link", { name: "Wyczyść filtry", exact: true }).click();
  await expect(page).toHaveURL(/\/items$/);
  expect(new URL(page.url()).searchParams.has("category")).toBe(false);
  await more.click();
  await expect(category).toHaveValue("");
  await expect(page.getByLabel("Aktywne filtry")).toHaveCount(0);

  await page.locator('select[name="itemStatus"]').selectOption("archived");
  await expect(itemCard(page, data.item.oldDocument)).toBeVisible();
  await expect(itemCard(page, data.item.charger)).toHaveCount(0);

  await page.locator('select[name="added"]').selectOption("7d");
  await expect(page).toHaveURL(/added=7d/);
  await expect(page.getByLabel("Aktywne filtry")).toContainText("Ostatnie 7 dni");
  await expect(itemCard(page, data.item.oldDocument)).toBeVisible();
});

test("Item filters and results remain isolated to the active household", async ({ page, browser }) => {
  const data = await prepareDeletionDataset(page, "item-filter-isolation-source");
  const other = await browser.newContext({ baseURL: new URL(page.url()).origin });

  try {
    const otherPage = await other.newPage();
    await registerAndCreateHousehold(otherPage, "item-filter-isolation-target");
    await otherPage.goto("/items");

    await expect(otherPage.getByRole("navigation", { name: "Widok Rzeczy" }).getByRole("link", { name: data.room.salon, exact: true })).toHaveCount(0);
    for (const [name, label] of [
      ["storage", data.furniture.chest],
      ["position", data.storageSpace.upperDrawer],
    ] as const) {
      await expect(otherPage.locator(`select[name="${name}"] option`).filter({ hasText: label })).toHaveCount(0);
    }

    const search = otherPage.getByRole("searchbox", { name: "Szukaj", exact: true });
    await search.fill(data.suffix);
    await search.press("Enter");
    await expect(otherPage).toHaveURL(new RegExp(`q=${encodeURIComponent(data.suffix)}`));
    await expect(itemCard(otherPage, data.item.charger)).toHaveCount(0);
    await expect(otherPage.getByText("Brak przedmiotów pasujących do wybranych filtrów.", { exact: true })).toBeVisible();

    await otherPage.getByRole("link", { name: "Wyczyść filtry", exact: true }).click();
    await expect(otherPage).toHaveURL(/\/items$/);
    await expect(search).toHaveValue("");
  } finally {
    await other.close();
  }
});

test("Structure search is removed while icon search remains and mobile filters do not overflow", async ({ page }) => {
  const data = await prepareDeletionDataset(page, "item-filter-layout");
  await page.goto("/home");
  await expect(page.getByText("Szukaj w domu", { exact: true })).toHaveCount(0);
  await expect(page.getByPlaceholder("Pomieszczenie, Mebel, Schowek lub kod")).toHaveCount(0);

  await page.getByRole("button", { name: "Dodaj pomieszczenie" }).click();
  const form = page.locator("form").filter({ has: page.getByRole("button", { name: "Utwórz pomieszczenie" }) });
  await form.getByRole("button", { name: "Zmień ikonę" }).click();
  const iconDialog = page.getByRole("dialog", { name: "Wybierz ikonę" });
  await iconDialog.getByRole("button", { name: "Wszystkie ikony" }).click();
  await expect(iconDialog.getByRole("searchbox", { name: "Szukaj ikony" })).toBeVisible();
  await page.keyboard.press("Escape");

  await page.goto("/items");
  await page.getByRole("button", { name: "Dodaj przedmiot", exact: true }).click();
  const desktopDialog = page.getByRole("dialog", { name: "Dodaj przedmiot" });
  const desktopSelects = desktopDialog.locator('select[name="typ"], select[name="category_id"], [data-location-field]');
  await expect(desktopSelects).toHaveCount(5);
  await page.keyboard.press("Escape");

  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/items");
  await expect(page.getByRole("searchbox", { name: "Szukaj", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Szukaj", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Filtry", exact: true }).click();
  await expect(page.getByText("Czas dodania", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole("button", { name: "Dodaj przedmiot", exact: true }).click();
  const addDialog = page.getByRole("dialog", { name: "Dodaj przedmiot" });
  const itemForm = addDialog.locator("form");
  const formSelects = itemForm.locator('select[name="typ"], select[name="category_id"], [data-location-field]');
  await expect(formSelects).toHaveCount(5);

  const dialogBox = await addDialog.boundingBox();
  for (const select of await formSelects.all()) {
    const box = await select.boundingBox();
    expect(box?.x).toBeGreaterThanOrEqual(dialogBox?.x ?? 0);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual((dialogBox?.x ?? 0) + (dialogBox?.width ?? 0));
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  const roomSelect = itemForm.locator('[data-location-field="room_id"]');
  const furnitureSelect = itemForm.locator('[data-location-field="storage_location_l2_id"]');
  const storageSelect = itemForm.locator('[data-location-field="storage_location_l3_id"]');
  await roomSelect.focus();
  await page.keyboard.press("ArrowDown");
  await expect(roomSelect).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(roomSelect).toBeFocused();
  await expect(roomSelect).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(roomSelect).toBeFocused();
  await roomSelect.click();
  await itemForm.getByRole("option", { name: data.room.salon, exact: true }).click();
  await expect(furnitureSelect).toBeEnabled();
  await furnitureSelect.click();
  await itemForm.getByRole("option", { name: data.furniture.chest, exact: true }).click();
  await expect(storageSelect).toBeEnabled();
  await storageSelect.click();
  await itemForm.getByRole("option", { name: data.storageSpace.upperDrawer, exact: true }).click();
  await expect(itemForm.getByText("Wybrana lokalizacja")).toBeVisible();
  await expect(itemForm.locator("ol svg")).toHaveCount(3);
  await roomSelect.click();
  await itemForm.getByRole("option", { name: data.room.kitchen, exact: true }).click();
  await expect(itemForm.locator('input[name="storage_location_l2_id"]')).toHaveValue("");
  await expect(itemForm.locator('input[name="storage_location_l3_id"]')).toHaveValue("");

  await page.keyboard.press("Escape");
  const card = itemCard(page, data.item.charger);
  await card.getByRole("button", { name: "Edytuj rzecz", exact: true }).click();
  const editForm = card.getByRole("form", { name: "Edytuj rzecz", exact: true });
  const editSelects = editForm.locator('select[name="typ"], select[name="category_id"], [data-location-field]');
  await expect(editSelects).toHaveCount(5);
  const editFormBox = await editForm.boundingBox();
  for (const select of await editSelects.all()) {
    const box = await select.boundingBox();
    expect(box?.x).toBeGreaterThanOrEqual(editFormBox?.x ?? 0);
    expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual((editFormBox?.x ?? 0) + (editFormBox?.width ?? 0));
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});
