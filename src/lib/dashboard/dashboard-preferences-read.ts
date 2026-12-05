export type DashboardPreferencesRow = {
  visible_modules: string[] | null;
  module_order?: string[] | null;
};

export type DashboardPreferencesQueryError = {
  code?: string | null;
  message?: string | null;
  details?: string | null;
  hint?: string | null;
};

export type DashboardPreferencesQueryResult = {
  data: DashboardPreferencesRow | null;
  error: DashboardPreferencesQueryError | null;
};

export type DashboardPreferencesQuery = (
  columns: "visible_modules, module_order" | "visible_modules",
) => PromiseLike<DashboardPreferencesQueryResult>;

export type DashboardPreferencesReadResult =
  | {
      ok: true;
      visibleModules: string[] | null;
      moduleOrder: string[] | null;
      usedFallback: boolean;
    }
  | {
      ok: false;
      errorCode: string | null;
    };

const MISSING_COLUMN_CODES = new Set(["42703", "PGRST204"]);

const MISSING_COLUMN_PHRASES = [
  "does not exist",
  "could not find",
  "schema cache",
  "nie istnieje",
];

/**
 * True only when the error unambiguously means the module_order column is not
 * available yet. RLS, auth and every other database error must stay visible and
 * must not trigger the fallback query.
 */
export function isMissingModuleOrderColumnError(
  error: DashboardPreferencesQueryError | null,
): boolean {
  if (!error) {
    return false;
  }

  const code = typeof error.code === "string" ? error.code.trim() : "";

  if (MISSING_COLUMN_CODES.has(code)) {
    return true;
  }

  const text = [error.message, error.details, error.hint]
    .filter((value): value is string => typeof value === "string")
    .join(" ")
    .toLowerCase();

  if (!text.includes("module_order")) {
    return false;
  }

  return MISSING_COLUMN_PHRASES.some((phrase) => text.includes(phrase));
}

/**
 * Reads Dashboard preferences behind one shared contract.
 *
 * The primary query always asks for both columns, so healthy deployments need a
 * single round trip. Only a missing module_order column triggers the narrow
 * fallback that reads visible_modules alone; the registry then supplies order.
 * Any other failure is returned as `ok: false` instead of being disguised as an
 * empty/default preference set.
 */
export async function readDashboardPreferences(
  query: DashboardPreferencesQuery,
): Promise<DashboardPreferencesReadResult> {
  const primary = await query("visible_modules, module_order");

  if (!primary.error) {
    return {
      ok: true,
      visibleModules: primary.data?.visible_modules ?? null,
      moduleOrder: primary.data?.module_order ?? null,
      usedFallback: false,
    };
  }

  if (!isMissingModuleOrderColumnError(primary.error)) {
    return { ok: false, errorCode: primary.error.code ?? null };
  }

  const fallback = await query("visible_modules");

  if (fallback.error) {
    return { ok: false, errorCode: fallback.error.code ?? null };
  }

  return {
    ok: true,
    visibleModules: fallback.data?.visible_modules ?? null,
    moduleOrder: null,
    usedFallback: true,
  };
}
