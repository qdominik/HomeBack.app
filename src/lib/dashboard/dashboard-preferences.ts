import { dashboardModuleDefinitions } from "./module-registry";
import type { DashboardModuleDefinition } from "./module-registry";

export type DashboardModuleKeysInput =
  | { ok: true; moduleKeys: string[] }
  | { ok: false };

export type DashboardPreferencesInput = {
  visibleModules: string[] | null | undefined;
  moduleOrder?: string[] | null | undefined;
};

/**
 * How a submitted personalization form should change the stored order.
 * - preserve: the form did not submit any module_order field (older client);
 *   keep the previously stored order instead of resetting it.
 * - set: store the submitted order; an empty array means registry default.
 * - invalid: the submitted order payload cannot be trusted.
 */
export type DashboardModuleOrderUpdate =
  | { kind: "preserve" }
  | { kind: "set"; moduleOrder: string[] }
  | { kind: "invalid" };

const knownModuleKeys = new Set<string>(
  dashboardModuleDefinitions.map((module) => module.key),
);

const registryModuleOrder = dashboardModuleDefinitions.map(
  (module) => module.key,
);

export function isKnownDashboardModuleKey(moduleKey: string): boolean {
  return knownModuleKeys.has(moduleKey);
}

/**
 * Validates a raw list of module keys coming from an untrusted client.
 * Non-array payloads and non-string entries are rejected outright.
 * Unknown module ids and duplicates are dropped instead of being saved.
 * Insertion order of first-seen known keys is preserved.
 */
export function parseDashboardModuleKeysInput(
  value: unknown,
): DashboardModuleKeysInput {
  if (!Array.isArray(value)) {
    return { ok: false };
  }

  const uniqueKnownKeys = new Set<string>();

  for (const entry of value) {
    if (typeof entry !== "string") {
      return { ok: false };
    }
    if (isKnownDashboardModuleKey(entry)) {
      uniqueKnownKeys.add(entry);
    }
  }

  return { ok: true, moduleKeys: [...uniqueKnownKeys] };
}

export function filterKnownDashboardModuleKeys(value: unknown[]): string[] {
  const uniqueKnownKeys = new Set<string>();

  for (const entry of value) {
    if (typeof entry === "string" && isKnownDashboardModuleKey(entry)) {
      uniqueKnownKeys.add(entry);
    }
  }

  return [...uniqueKnownKeys];
}

/**
 * Resolves the personal module order for a profile.
 * - null/undefined/empty → registry order
 * - known keys keep their stored relative order
 * - unknown/removed keys are dropped without error
 * - newly added registry modules append at the end in registry order
 */
export function resolveDashboardModuleOrder(
  storedModuleOrder: string[] | null | undefined,
): string[] {
  if (!storedModuleOrder || storedModuleOrder.length === 0) {
    return [...registryModuleOrder];
  }

  const orderedKnown = filterKnownDashboardModuleKeys(storedModuleOrder);
  const orderedSet = new Set(orderedKnown);
  const newcomers = registryModuleOrder.filter((key) => !orderedSet.has(key));

  return [...orderedKnown, ...newcomers];
}

export function getDefaultDashboardModuleOrder(): string[] {
  return [...registryModuleOrder];
}

export function resolveOrderedDashboardModules(
  storedModuleOrder: string[] | null | undefined,
): DashboardModuleDefinition[] {
  const order = resolveDashboardModuleOrder(storedModuleOrder);
  const byKey = new Map<string, DashboardModuleDefinition>(
    dashboardModuleDefinitions.map((module) => [module.key, module]),
  );

  return order.flatMap((key) => {
    const definition = byKey.get(key);
    return definition ? [definition] : [];
  });
}

/**
 * Single source of truth for which Dashboard modules are rendered and in what order.
 * Without stored visibility preferences the registry defaultVisible wins.
 * Stored visibility preferences take over control: only selected, still-known
 * modules are shown; removed module ids are ignored without errors.
 * Order comes from module_order when present; otherwise registry order.
 */
export function resolveVisibleDashboardModules(
  storedVisibleModules: string[] | null | undefined,
  storedModuleOrder?: string[] | null | undefined,
): DashboardModuleDefinition[] {
  const orderedModules = resolveOrderedDashboardModules(storedModuleOrder);

  if (!storedVisibleModules) {
    return orderedModules.filter((module) => module.defaultVisible);
  }

  const allowedKeys = new Set(
    filterKnownDashboardModuleKeys(storedVisibleModules),
  );

  return orderedModules.filter((module) => allowedKeys.has(module.key));
}

/**
 * True when the stored order matches the registry default (or is empty/absent).
 * Used to decide whether the "restore default order" control should be enabled.
 */
export function isDefaultDashboardModuleOrder(
  storedModuleOrder: string[] | null | undefined,
): boolean {
  if (!storedModuleOrder || storedModuleOrder.length === 0) {
    return true;
  }

  const resolved = resolveDashboardModuleOrder(storedModuleOrder);
  if (resolved.length !== registryModuleOrder.length) {
    return false;
  }

  return resolved.every((key, index) => key === registryModuleOrder[index]);
}

/**
 * Decides what a save request does with module_order.
 *
 * The previous UI did not submit module_order at all. Treating that absence as
 * "reset to default" would silently overwrite an order saved by a newer client,
 * so a missing field always preserves the stored value. An explicitly submitted
 * default order is stored as an empty array.
 */
export function resolveDashboardModuleOrderUpdate(input: {
  orderFieldPresent: boolean;
  orderValues: unknown[];
}): DashboardModuleOrderUpdate {
  if (!input.orderFieldPresent) {
    return { kind: "preserve" };
  }

  const parsed = parseDashboardModuleKeysInput(input.orderValues);

  if (!parsed.ok) {
    return { kind: "invalid" };
  }

  return {
    kind: "set",
    moduleOrder: isDefaultDashboardModuleOrder(parsed.moduleKeys)
      ? []
      : parsed.moduleKeys,
  };
}
