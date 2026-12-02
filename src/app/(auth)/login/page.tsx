import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppHeader } from "@/components/app-shell";
import Link from "next/link";
import { redirect } from "next/navigation";
import { BrandLogo } from "@/components/brand-logo";
import { t } from "@/lib/i18n";
import { routes } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { login, resendConfirmation } from "../actions";
import {
  invitationReturnPath,
  safeAuthReturnPath,
} from "@/lib/auth/return-path";

type LoginPageProps = {
  searchParams: Promise<{ email?: string; error?: string; next?: string }>;
};

const errorMessages: Record<string, string> = {
  confirmation_expired: t.auth.errors.confirmationExpired,
  confirmation_resend_failed: "Nie udało się przygotować ponownego potwierdzenia. Spróbuj ponownie później.",
  confirmation_resend_sent: "Jeśli dla tego adresu oczekuje potwierdzenie, wysłaliśmy nową wiadomość. Sprawdź skrzynkę odbiorczą i spam.",
  confirmation_failed: t.auth.errors.confirmationFailed,
  invalid_credentials: t.auth.errors.invalidCredentials,
  missing_fields: t.auth.errors.missingFields,
  session_expired: t.auth.errors.sessionExpired,
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const next = safeAuthReturnPath(params.next);
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  // An Auth callback error must remain visible even when another account has
  // an active session; otherwise the session masks otp_expired/invalid states.
  if (claimsData?.claims?.sub && !params.error) {
    if (next) redirect(next);
    const { data: profile } = await supabase
      .from("profile")
      .select("id")
      .eq("id", claimsData.claims.sub)
      .maybeSingle();

    redirect(profile ? routes.dashboard : `${routes.register}?step=household`);
  }

  const errorMessage = params.error
    ? (errorMessages[params.error] ?? t.auth.errors.unknown)
    : null;

  return (
    <>
      <AppHeader />
      <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-8">
      <section className="w-full max-w-sm rounded-md border border-line bg-surface p-6">
        <div className="flex justify-center">
          <BrandLogo className="w-44 sm:w-52" priority variant="horizontal" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold">{t.auth.loginTitle}</h1>
        {params.error === "confirmation_login_required" ? (
          <p role="status" className="ui-status-info mt-4 rounded-md border px-3 py-2 text-sm">
            {t.auth.confirmationLoginRequired}
          </p>
        ) : errorMessage ? (
          <p className="ui-status-danger mt-4 rounded-md border px-3 py-2 text-sm">
            {errorMessage}
          </p>
        ) : null}
        {params.error === "confirmation_expired" && params.email ? (
          <p className="mt-3 text-sm text-muted">Po zalogowaniu wrócisz bezpośrednio do procesu zaproszenia.</p>
        ) : null}
        {claimsData?.claims?.sub && params.error ? (
          <form action="/auth/signout" className="mt-3" method="post">
            <Button className="w-full" variant="secondary" type="submit">
              Wyloguj się i spróbuj ponownie
            </Button>
          </form>
        ) : null}
        {params.error === "confirmation_expired" && params.email ? (
          <form action={resendConfirmation} className="mt-3" method="post">
            <input name="email" type="hidden" value={params.email} />
            {next ? <input name="next" type="hidden" value={next} /> : null}
            <Button className="w-full" variant="secondary" type="submit">
              Wyślij ponownie potwierdzenie
            </Button>
          </form>
        ) : null}
        <form
          action={next === invitationReturnPath ? "/invite/login" : login}
          className="mt-6 space-y-4"
          method={next === invitationReturnPath ? "post" : undefined}
        >
          {next ? <input name="next" type="hidden" value={next} /> : null}
          <label className="ui-label">
            {t.auth.email}
            <Input
              autoComplete="email"
              className="mt-2"
              defaultValue={params.email ?? ""}
              name="email"
              required
              type="email"
            />
          </label>
          <label className="ui-label">
            {t.auth.password}
            <Input
              autoComplete="current-password"
              className="mt-2"
              name="password"
              required
              type="password"
            />
          </label>
          <Button className="w-full" type="submit">
            {t.auth.signIn}
          </Button>
        </form>
        <Link className="mt-4 block text-center text-sm font-medium text-accent-text" href={next ? `${routes.register}?${new URLSearchParams({ email: params.email ?? "", next }).toString()}` : routes.register}>
          {t.auth.createAccount}
        </Link>
      </section>
    </main>
    </>
  );
}
