import { randomUUID } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

const appURL = `http://127.0.0.1:${process.env.E2E_PORT ?? "3001"}`;
const mailpitAPIURL = "http://127.0.0.1:54324/api/v1";
const confirmationTimeout = 15_000;

export type E2ECredentials = {
  email: string;
  householdName: string;
  name: string;
  password: string;
};

type MailpitMessage = {
  ID?: string;
  To?: Array<{ Address?: string }>;
  to?: string;
};

function pause(milliseconds: number) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function confirmationURL(link: string) {
  const url = new URL(link.replaceAll("&amp;", "&"));
  url.protocol = "http:";
  url.host = new URL(appURL).host;
  return url.toString();
}

async function latestMailpitLink(
  email: string,
  pattern: RegExp,
  excludedMessageId?: string,
) {
  const deadline = Date.now() + confirmationTimeout;

  while (Date.now() < deadline) {
    const inboxResponse = await fetch(`${mailpitAPIURL}/messages`);
    expect(inboxResponse.ok).toBeTruthy();

    const inbox = await inboxResponse.json();
    const messages = (inbox.messages ?? []) as MailpitMessage[];
    const candidates = messages.filter((entry) =>
      entry.ID !== excludedMessageId &&
      String(entry.To?.[0]?.Address ?? entry.to ?? "").includes(email),
    );

    for (const message of candidates) {
      if (!message.ID) continue;
      const messageResponse = await fetch(
        `${mailpitAPIURL}/message/${message.ID}`,
      );
      expect(messageResponse.ok).toBeTruthy();

      const body = JSON.stringify(await messageResponse.json());
      const link = body.match(pattern)?.[0];
      if (link) return { id: message.ID, link };
    }

    await pause(250);
  }

  throw new Error(`Expected e-mail link for ${email} did not arrive in Mailpit.`);
}

export async function latestConfirmationLink(email: string) {
  return (
    await latestMailpitLink(
      email,
      /https?:\/\/[^"'<\s]+\/auth\/confirm\?[^"'<\s]+/,
    )
  ).link;
}

export async function latestInvitationMessage(
  email: string,
  excludedMessageId?: string,
) {
  const message = await latestMailpitLink(
    email,
    /https?:\/\/[^"'<\s]+\/invite\/accept#token=[0-9a-f]{64}/,
    excludedMessageId,
  );
  return {
    id: message.id,
    link: confirmationURL(message.link),
  };
}

export async function expireInvitation(email: string) {
  const supabaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.E2E_LOCAL_SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseURL || !serviceRoleKey) {
    throw new Error("Local Supabase service credentials are required for E2E setup.");
  }

  const supabase = createClient(supabaseURL, serviceRoleKey, {
    auth: { persistSession: false },
  });
  const now = Date.now();
  const { data, error } = await supabase
    .from("household_invitation")
    .update({
      created_at: new Date(now - 48 * 60 * 60 * 1_000 - 60_000).toISOString(),
      expires_at: new Date(now - 60_000).toISOString(),
    })
    .eq("email", email)
    .eq("status", "pending")
    .select("id");

  expect(error, "expire invitation setup").toBeNull();
  expect(data, "one pending invitation to expire").toHaveLength(1);
}

export async function confirmLatestEmail(page: Page, email: string) {
  const response = await page.context().request.get(
    confirmationURL(await latestConfirmationLink(email)),
    { maxRedirects: 0 },
  );
  expect(response.status(), "email confirmation response").toBe(307);
}

export function newE2ECredentials(prefix: string): E2ECredentials {
  const unique = `${Date.now()}-${randomUUID().slice(0, 8)}`;

  return {
    email: `${prefix}-${unique}@example.test`,
    householdName: `E2E Dom ${unique}`,
    name: "E2E Admin",
    password: "Password123!",
  };
}

export async function registerAndWaitForEmail(
  page: Page,
  credentials: E2ECredentials,
) {
  await page.goto("/register");
  await page.locator('input[name="name"]').fill(credentials.name);
  await page.locator('input[name="email"]').fill(credentials.email);
  await page.locator('input[name="password"]').fill(credentials.password);
  await page.getByRole("button", { name: /Utw/ }).click();
  await expect(page.getByRole("heading", { name: /Sprawd/ })).toBeVisible();
}

export async function registerAndConfirmEmail(page: Page, credentials: E2ECredentials) {
  await registerAndWaitForEmail(page, credentials);
  await confirmLatestEmail(page, credentials.email);
}

export async function createHousehold(page: Page, credentials: E2ECredentials) {
  await page.goto("/register?step=household");
  await expect(page.getByRole("heading", { name: /Utw/ })).toBeVisible();
  await page.locator('input[name="name"]').fill(credentials.name);
  await page
    .locator('input[name="household_name"]')
    .fill(credentials.householdName);
  await page.locator('select[name="household_type"]').selectOption("dom");
  await page.getByRole("button", { name: /Utw/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function registerAndCreateHousehold(page: Page, prefix = "m3-e2e") {
  const credentials = newE2ECredentials(prefix);
  await registerAndConfirmEmail(page, credentials);
  await createHousehold(page, credentials);
  return credentials;
}

export async function signIn(page: Page, credentials: E2ECredentials) {
  await page.goto("/login");
  await page.locator('input[name="email"]').fill(credentials.email);
  await page.locator('input[name="password"]').fill(credentials.password);
  await page.getByRole("button", { name: /Zaloguj/ }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function signOut(page: Page) {
  const response = await page.request.post("/auth/signout", {
    maxRedirects: 0,
  });
  expect(response.status()).toBe(303);
  await page.goto("/login");
}

export async function inviteHouseholdMember(page: Page, email: string) {
  await page.goto("/family");
  await page.getByLabel("Adres e-mail").fill(email);
  await page.getByRole("button", { name: "Wyślij zaproszenie" }).click();
  await expect(
    page.getByText(
      `Zaproszenie zostało przekazane do wysyłki na adres ${email}.`,
      { exact: true },
    ),
  ).toBeVisible();

  const { link } = await latestInvitationMessage(email);
  return link;
}

export async function acceptHouseholdInvitation(
  page: Page,
  invitationLink: string,
  credentials: E2ECredentials,
) {
  await page.goto(invitationLink);
  await expect(
    page.getByRole("heading", { name: "Wymagane logowanie" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Zaloguj się" }).click();
  await page.locator('input[name="password"]').fill(credentials.password);
  await page.getByRole("button", { name: /Zaloguj/ }).click();
  await expect(
    page.getByRole("heading", { name: "Gotowe do przyjęcia" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Przyjmij zaproszenie" }).click();
  await expect(page).toHaveURL(/\/family\?invitation=accepted$/);
}
