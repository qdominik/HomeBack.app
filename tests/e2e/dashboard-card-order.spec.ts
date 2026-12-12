import { expect, test, type Page } from "@playwright/test";
import {
  acceptHouseholdInvitation,
  inviteHouseholdMember,
  newE2ECredentials,
  registerAndConfirmEmail,
  registerAndCreateHousehold,
  signIn,
  signOut,
} from "./support/auth";

const defaultVisibleKeys = [
  "recent-items",
  "expiring-items",
  "category-count",
  "activity",
  "rooms",
  "shopping-list",
] as const;

const personalizationListName = "Kolejność i widoczność kart Dashboardu";

function personalizationList(page: Page) {
  return page.getByRole("list", {
    name: personalizationListName,
    exact: true,
  });
}

async function personalizationOrder(page: Page): Promise<string[]> {
  return personalizationList(page)
    .locator("li")
    .evaluateAll((nodes) =>
      nodes.map((node) => node.getAttribute("data-module-key") ?? ""),
    );
}

function dashboardCards(page: Page) {
  // During streaming the loading placeholders also carry data-dashboard-module.
  // Only fully rendered cards have a module status and can be ordered by the user.
  return page.locator("[data-dashboard-module][data-module-status]:visible");
}

async function dashboardOrder(page: Page): Promise<string[]> {
  const cards = dashboardCards(page);
  await expect(cards.first()).toBeVisible();
  return cards.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute("data-dashboard-module") ?? ""),
  );
}

async function openPersonalization(page: Page) {
  await page.goto("/settings?tab=dashboard-personalization");
  await expect(personalizationList(page)).toBeVisible();
}

async function saveView(page: Page) {
  await page.getByRole("button", { name: "Zapisz widok", exact: true }).click();
  await expect(page).toHaveURL(/status=dashboard_preferences_saved/);
}

function rowFor(page: Page, key: string) {
  return personalizationList(page).locator(`li[data-module-key="${key}"]`);
}

function dragHandleFor(page: Page, key: string) {
  return rowFor(page, key).getByRole("button", {
    name: /Przeciągnij, aby zmienić kolejność/,
  });
}

async function dragWithMouse(page: Page, fromKey: string, toKey: string) {
  const row = rowFor(page, fromKey);
  await row.scrollIntoViewIfNeeded();

  const handle = dragHandleFor(page, fromKey);
  const handleBox = await handle.boundingBox();
  const targetBox = await rowFor(page, toKey).boundingBox();

  if (!handleBox || !targetBox) {
    throw new Error("Drag geometry is not available");
  }

  const x = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;

  await page.mouse.move(x, startY);
  await page.mouse.down();
  // Cross the drag threshold before aiming at the destination row.
  await page.mouse.move(x, startY + 12, { steps: 2 });
  await page.mouse.move(x, targetBox.y + 2, { steps: 10 });
  await page.mouse.up();
}

async function dispatchSimulatedTouchDrag(
  page: Page,
  fromKey: string,
  toKey: string,
  pointerId: number,
  options: { finish?: boolean } = {},
) {
  const handle = dragHandleFor(page, fromKey);
  const handleBox = await handle.boundingBox();
  const targetBox = await rowFor(page, toKey).boundingBox();

  if (!handleBox || !targetBox) {
    throw new Error("Touch drag geometry is not available");
  }

  const clientX = handleBox.x + handleBox.width / 2;
  const startY = handleBox.y + handleBox.height / 2;

  await handle.dispatchEvent("pointerdown", {
    bubbles: true,
    button: 0,
    buttons: 1,
    clientX,
    clientY: startY,
    isPrimary: true,
    pointerId,
    pointerType: "touch",
  });
  await handle.dispatchEvent("pointermove", {
    bubbles: true,
    button: 0,
    buttons: 1,
    clientX,
    clientY: startY + 14,
    isPrimary: true,
    pointerId,
    pointerType: "touch",
  });
  await handle.dispatchEvent("pointermove", {
    bubbles: true,
    button: 0,
    buttons: 1,
    clientX,
    clientY: targetBox.y + 2,
    isPrimary: true,
    pointerId,
    pointerType: "touch",
  });
  if (options.finish === false) {
    return;
  }

  await handle.dispatchEvent("pointerup", {
    bubbles: true,
    button: 0,
    buttons: 0,
    clientX,
    clientY: targetBox.y + 2,
    isPrimary: true,
    pointerId,
    pointerType: "touch",
  });
}

test.describe("Dashboard card order personalization", () => {
  test("reorder persists after reload and can be restored to default", async ({
    page,
  }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order");
    await openPersonalization(page);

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

    await saveView(page);

    // Dashboard reflects the personalized order for visible cards.
    await page.goto("/dashboard");
    await expect(dashboardCards(page).first()).toHaveAttribute(
      "data-dashboard-module",
      "expiring-items",
    );
    expect(await dashboardOrder(page)).toEqual(
      reordered.filter((key) =>
        (defaultVisibleKeys as readonly string[]).includes(key),
      ),
    );

    // Reload keeps the order.
    await page.reload();
    expect(await dashboardOrder(page)).toEqual(
      reordered.filter((key) =>
        (defaultVisibleKeys as readonly string[]).includes(key),
      ),
    );

    await openPersonalization(page);
    expect(await personalizationOrder(page)).toEqual(reordered);

    // Restore default order.
    await page
      .getByRole("button", {
        name: "Przywróć domyślną kolejność",
        exact: true,
      })
      .click();
    await saveView(page);

    await page.goto("/dashboard");
    expect(await dashboardOrder(page)).toEqual([...defaultVisibleKeys]);
  });

  test("mouse drag moves a card and survives a real logout and login", async ({
    page,
  }) => {
    const credentials = await registerAndCreateHousehold(
      page,
      "dashboard-card-order-mouse",
    );
    await openPersonalization(page);

    const initialOrder = await personalizationOrder(page);
    await dragWithMouse(page, "expiring-items", "recent-items");

    const reordered = await personalizationOrder(page);
    expect(reordered[0]).toBe("expiring-items");
    expect(reordered).toHaveLength(initialOrder.length);
    expect(reordered).not.toEqual(initialOrder);

    await saveView(page);

    await signOut(page);
    await signIn(page, credentials);

    await page.goto("/dashboard");
    expect((await dashboardOrder(page))[0]).toBe("expiring-items");

    await openPersonalization(page);
    expect(await personalizationOrder(page)).toEqual(reordered);
  });

  test("simulated touch pointer events reorder a card", async ({ page }) => {
    // These are synthetic pointer events, not a physical touch device test.
    await registerAndCreateHousehold(page, "dashboard-card-order-touch");
    await openPersonalization(page);

    await dispatchSimulatedTouchDrag(page, "rooms", "recent-items", 41);

    const reordered = await personalizationOrder(page);
    expect(reordered[0]).toBe("rooms");
  });

  test("losing pointer capture cancels the drag and restores the previous order", async ({
    page,
  }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order-capture");
    await openPersonalization(page);

    const initialOrder = await personalizationOrder(page);
    await dispatchSimulatedTouchDrag(page, "activity", "recent-items", 42, {
      finish: false,
    });

    // Simulates the browser revoking capture mid-gesture (e.g. a system gesture).
    await dragHandleFor(page, "activity").dispatchEvent("lostpointercapture", {
      bubbles: true,
      isPrimary: true,
      pointerId: 42,
      pointerType: "touch",
    });

    expect(await personalizationOrder(page)).toEqual(initialOrder);
  });

  test("Escape cancels an active drag and restores the pre-drag order", async ({
    page,
  }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order-escape");
    await openPersonalization(page);

    const initialOrder = await personalizationOrder(page);
    await rowFor(page, "expiring-items").scrollIntoViewIfNeeded();
    const handle = dragHandleFor(page, "expiring-items");
    const handleBox = await handle.boundingBox();
    const targetBox = await rowFor(page, "recent-items").boundingBox();

    if (!handleBox || !targetBox) {
      throw new Error("Drag geometry is not available");
    }

    const x = handleBox.x + handleBox.width / 2;
    const startY = handleBox.y + handleBox.height / 2;

    await page.mouse.move(x, startY);
    await page.mouse.down();
    await page.mouse.move(x, startY + 12, { steps: 2 });
    await page.mouse.move(x, targetBox.y + 2, { steps: 10 });
    expect((await personalizationOrder(page))[0]).toBe("expiring-items");

    await page.keyboard.press("Escape");
    await page.mouse.up();

    expect(await personalizationOrder(page)).toEqual(initialOrder);
  });

  test("minimal pointer movement does not reorder anything", async ({ page }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order-threshold");
    await openPersonalization(page);

    const initialOrder = await personalizationOrder(page);
    const handleBox = await dragHandleFor(page, "activity").boundingBox();

    if (!handleBox) {
      throw new Error("Drag handle is not visible");
    }

    const x = handleBox.x + handleBox.width / 2;
    const y = handleBox.y + handleBox.height / 2;

    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + 3, { steps: 2 });
    await page.mouse.up();

    expect(await personalizationOrder(page)).toEqual(initialOrder);
  });

  test("keyboard arrows reorder the focused row", async ({ page }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order-keyboard");
    await openPersonalization(page);

    const list = personalizationList(page);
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
    await openPersonalization(page);

    // Move rooms above activity, then hide activity.
    await page
      .getByRole("button", { name: "Przenieś w górę: Pomieszczenia", exact: true })
      .click();
    await page
      .getByRole("checkbox", { name: "Ostatnia aktywność", exact: true })
      .uncheck();
    await saveView(page);

    await page.goto("/dashboard");
    const visibleAfterHide = await dashboardOrder(page);
    expect(visibleAfterHide).not.toContain("activity");

    // Re-enable the card: it returns to its remembered slot, above category-count.
    await openPersonalization(page);
    await page
      .getByRole("checkbox", { name: "Ostatnia aktywność", exact: true })
      .check();
    await saveView(page);

    await page.goto("/dashboard");
    const visibleAfterRestore = await dashboardOrder(page);
    const roomsIndex = visibleAfterRestore.indexOf("rooms");
    const activityIndex = visibleAfterRestore.indexOf("activity");
    expect(roomsIndex).toBeGreaterThanOrEqual(0);
    expect(activityIndex).toBeGreaterThanOrEqual(0);
    expect(activityIndex).toBe(roomsIndex + 1);
  });

  test("older form without module_order preserves the saved order", async ({
    page,
  }) => {
    await registerAndCreateHousehold(page, "dashboard-card-order-old-form");
    await openPersonalization(page);

    // Save a custom order with the current form.
    for (let step = 0; step < 3; step += 1) {
      await page
        .getByRole("button", {
          name: "Przenieś w górę: Ostatnia aktywność",
          exact: true,
        })
        .click();
    }
    await saveView(page);

    await openPersonalization(page);
    const savedOrder = await personalizationOrder(page);
    expect(savedOrder[0]).toBe("activity");

    // Simulate a client that predates module_order: submit the real form with
    // the order fields removed and only a visibility change.
    await page
      .locator('input[name="module_order"]')
      .evaluateAll((nodes) => nodes.forEach((node) => node.remove()));
    await page
      .getByRole("checkbox", { name: "Pomieszczenia", exact: true })
      .uncheck();
    await saveView(page);

    await page.goto("/dashboard");
    const visibleOrder = await dashboardOrder(page);
    expect(visibleOrder).not.toContain("rooms");
    expect(visibleOrder[0]).toBe("activity");

    await openPersonalization(page);
    expect(await personalizationOrder(page)).toEqual(savedOrder);
  });

  test("two users in one household keep independent orders", async ({ page }) => {
    const member = newE2ECredentials("dashboard-card-order-household-member");

    // The invitee registers first; the invitation then joins both profiles to
    // one household through the normal application flow.
    await registerAndConfirmEmail(page, member);
    await signOut(page);

    const admin = await registerAndCreateHousehold(
      page,
      "dashboard-card-order-household-admin",
    );
    expect(admin.householdName).toBeTruthy();

    await openPersonalization(page);
    for (let step = 0; step < 3; step += 1) {
      await page
        .getByRole("button", {
          name: "Przenieś w górę: Ostatnia aktywność",
          exact: true,
        })
        .click();
    }
    await saveView(page);

    await openPersonalization(page);
    const adminOrder = await personalizationOrder(page);
    expect(adminOrder[0]).toBe("activity");

    const invitationLink = await inviteHouseholdMember(page, member.email);
    await signOut(page);
    await acceptHouseholdInvitation(page, invitationLink, member);

    await openPersonalization(page);

    const memberInitialOrder = await personalizationOrder(page);
    expect(memberInitialOrder[0]).toBe("recent-items");

    for (let step = 0; step < 4; step += 1) {
      await page
        .getByRole("button", {
          name: "Przenieś w górę: Pomieszczenia",
          exact: true,
        })
        .click();
    }
    await saveView(page);

    await openPersonalization(page);
    const memberOrder = await personalizationOrder(page);
    expect(memberOrder[0]).toBe("rooms");
    expect(memberOrder).not.toEqual(adminOrder);

    await signOut(page);
    await signIn(page, admin);
    await openPersonalization(page);
    expect(await personalizationOrder(page)).toEqual(adminOrder);
  });
});
