import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";
import {
  createHousehold,
  latestConfirmationLink,
  newE2ECredentials,
  registerAndConfirmEmail,
  registerAndWaitForEmail,
} from "./support/auth";

async function hostedConfirmationRedirect(email: string) {
  // Mailpit uses the local token_hash template. Exercise the hosted email
  // flow with that same one-time token and the real local Auth verifier.
  const emailLink = new URL((await latestConfirmationLink(email)).replaceAll("&amp;", "&"));
  const token = emailLink.searchParams.get("token_hash");
  if (!token) throw new Error("Expected a confirmation token in the local email");
  const verifyURL = new URL("http://127.0.0.1:54321/auth/v1/verify");
  verifyURL.search = new URLSearchParams({
    type: "signup", token, redirect_to: "http://127.0.0.1:3000/auth/confirm",
  }).toString();
  const response = await fetch(verifyURL, { redirect: "manual" });
  expect(response.status).toBe(303);
  const location = response.headers.get("location");
  if (!location) throw new Error("Expected Auth to redirect after verifying the email");
  return new URL(location);
}

test("confirmation in the registration browser opens household setup directly", async ({ page }) => {
  const credentials = newE2ECredentials("confirm-same-browser");
  await registerAndWaitForEmail(page, credentials);
  const callback = await hostedConfirmationRedirect(credentials.email);
  await page.goto(callback.pathname + callback.search);
  await expect(page.getByRole("heading", { name: "Utwórz gospodarstwo" })).toBeVisible();
});

test("confirmation in a second browser prompts for a password and continues household setup", async ({
  page, browser, baseURL,
}) => {
  const credentials = newE2ECredentials("confirm-pkce");
  await registerAndWaitForEmail(page, credentials);
  const callback = await hostedConfirmationRedirect(credentials.email);
  expect(callback.pathname).toBe("/auth/confirm");
  expect(callback.searchParams.has("code")).toBe(true);

  const second = await browser.newContext({ baseURL });
  try {
    const loginPage = await second.newPage();
    await loginPage.goto(callback.pathname + callback.search);
    await expect(loginPage.getByRole("status").filter({ hasText: "Zaloguj się hasłem" })).toBeVisible();
    await loginPage.locator('input[name="email"]').fill(credentials.email);
    await loginPage.locator('input[name="password"]').fill(credentials.password);
    await loginPage.getByRole("button", { name: "Zaloguj", exact: true }).click();
    await expect(loginPage.getByRole("heading", { name: "Utwórz gospodarstwo" })).toBeVisible();
    await expect(loginPage.locator('input[name="name"]')).toHaveValue(credentials.name);
  } finally {
    await second.close();
  }
});

test("an expired email from the hosted confirmation flow keeps the expired-link message", async ({ page }) => {
  const credentials = newE2ECredentials("expired-signup");
  await registerAndWaitForEmail(page, credentials);

  // Age only this test's pending email in the local Supabase container.
  const updated = execFileSync("docker", [
    "exec", "-i", "supabase_db_Homeback.app", "psql", "-XAtq",
    "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-v", `email=${credentials.email}`,
  ], {
    input: `update auth.users set confirmation_sent_at = now() - interval '2 days'
            where email = :'email' and email_confirmed_at is null and created_at > now() - interval '10 minutes'
            returning 1;`,
    encoding: "utf8",
  });
  expect(updated.trim()).toBe("1");
  const callback = await hostedConfirmationRedirect(credentials.email);
  expect(callback.searchParams.get("error_code")).toBe("otp_expired");
  await page.goto(callback.pathname + callback.search);
  await expect(page).toHaveURL(/\/login\?error=confirmation_expired$/);
  await expect(page.getByText(/Link potwierdzający adres e-mail jest nieważny/)).toBeVisible();
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);
});

test("registration, Mailpit confirmation, household, login and route protection", async ({
  page,
}) => {
  const credentials = newE2ECredentials("auth-e2e");

  await registerAndConfirmEmail(page, credentials);
  await createHousehold(page, credentials);
  await page.getByRole("button", { name: "Otwórz menu", exact: true }).click();
  await expect(page.getByText(credentials.householdName)).toBeVisible();
  await expect(page.getByRole("button", { name: "Wyloguj" })).toBeVisible();

  const logoutResponse = page.waitForResponse(response => new URL(response.url()).pathname === "/auth/signout");
  const origin = new URL(page.url()).origin;
  await page.getByRole("button", { name: "Wyloguj" }).click();
  const response = await logoutResponse;
  expect(response.status()).toBe(303);
  expect(response.headers().location).toBe("/login");
  await expect(page).toHaveURL(/\/login$/);

  expect(new URL(page.url()).origin).toBe(origin);
  const loginResponse = await page.goto("/login");
  expect(loginResponse?.status()).toBe(200);
  await expect(page.getByText("410: GONE", { exact: true })).toHaveCount(0);
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login$/);

  await page.locator('input[name="email"]').fill(credentials.email);
  await page.locator('input[name="password"]').fill(credentials.password);
  await page.getByRole("button", { name: /Zaloguj/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await page.getByRole("button", { name: "Otwórz menu", exact: true }).click();
  await expect(page.getByText(credentials.householdName)).toBeVisible();
});


test("logout redirect stays on the request origin even with an obsolete configured site URL", async ({ page }) => {
  const response = await page.request.post("/auth/signout", { maxRedirects: 0 });
  expect(response.status()).toBe(303);
  expect(response.headers().location).toBe("/login");
  const login = await page.goto(response.headers().location);
  expect(login?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Logowanie", exact: true })).toBeVisible();
});
