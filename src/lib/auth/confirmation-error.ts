export type ConfirmationErrorCode =
  | "confirmation_expired"
  | "confirmation_failed"
  | "confirmation_login_required";

export function classifyConfirmationError(code: string | null | undefined): ConfirmationErrorCode {
  switch (code) {
    case "pkce_code_verifier_not_found":
    case "bad_code_verifier":
      return "confirmation_login_required";
    case "otp_expired":
    case "flow_state_expired":
      return "confirmation_expired";
    default:
      return "confirmation_failed";
  }
}

/** Maps Supabase callback errors to stable, non-sensitive UI states. */
export function getConfirmationError(params: URLSearchParams): ConfirmationErrorCode | null {
  const errorCode = params.get("error_code");
  const error = params.get("error");
  if (!errorCode && !error) return null;
  return classifyConfirmationError(errorCode);
}
