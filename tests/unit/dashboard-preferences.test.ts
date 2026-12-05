import assert from "node:assert/strict";
import test from "node:test";
import { dashboardModuleDefinitions } from "../../src/lib/dashboard/module-registry";
import {
  filterKnownDashboardModuleKeys,
  getDefaultDashboardModuleOrder,
  isDefaultDashboardModuleOrder,
  isKnownDashboardModuleKey,
  parseDashboardModuleKeysInput,
  resolveDashboardModuleOrder,
  resolveDashboardModuleOrderUpdate,
  resolveOrderedDashboardModules,
  resolveVisibleDashboardModules,
} from "../../src/lib/dashboard/dashboard-preferences";
import {
  isMissingModuleOrderColumnError,
  readDashboardPreferences,
  type DashboardPreferencesQuery,
  type DashboardPreferencesQueryResult,
} from "../../src/lib/dashboard/dashboard-preferences-read";

const registryKeys = dashboardModuleDefinitions.map((module) => module.key);

test("module registry has unique keys and boolean defaultVisible", () => {
  const keys = dashboardModuleDefinitions.map((module) => module.key);

  assert.equal(keys.length, new Set(keys).size);
  assert.ok(keys.length > 0);
  assert.ok(
    dashboardModuleDefinitions.every(
      (module) => typeof module.defaultVisible === "boolean",
    ),
  );
});

test("without stored preferences the registry defaultVisible fallback wins", () => {
  const defaults = resolveVisibleDashboardModules(null);
  const expected = dashboardModuleDefinitions
    .filter((module) => module.defaultVisible)
    .map((module) => module.key);

  assert.deepEqual(
    defaults.map((module) => module.key),
    expected,
  );

  assert.deepEqual(
    resolveVisibleDashboardModules(undefined).map((module) => module.key),
    expected,
  );
});

test("stored visibility shows only selected known modules in registry order by default", () => {
  const visible = resolveVisibleDashboardModules(["recent-items"]);

  assert.deepEqual(visible.map((module) => module.key), ["recent-items"]);

  const withoutCustomOrder = resolveVisibleDashboardModules([
    "activity",
    "recent-items",
  ]);

  assert.deepEqual(withoutCustomOrder.map((module) => module.key), [
    "recent-items",
    "activity",
  ]);
});

test("stored module order controls visible card sequence", () => {
  const ordered = resolveVisibleDashboardModules(
    ["recent-items", "activity", "rooms"],
    ["rooms", "activity", "recent-items"],
  );

  assert.deepEqual(ordered.map((module) => module.key), [
    "rooms",
    "activity",
    "recent-items",
  ]);
});

test("hidden modules keep their remembered position when re-enabled", () => {
  const order = ["rooms", "activity", "recent-items", "category-count"];

  const withHidden = resolveVisibleDashboardModules(
    ["rooms", "recent-items"],
    order,
  );
  assert.deepEqual(withHidden.map((module) => module.key), [
    "rooms",
    "recent-items",
  ]);

  const reenabled = resolveVisibleDashboardModules(
    ["rooms", "activity", "recent-items"],
    order,
  );
  assert.deepEqual(reenabled.map((module) => module.key), [
    "rooms",
    "activity",
    "recent-items",
  ]);
});

test("new registry modules append at the end of a custom order", () => {
  const partialOrder = ["rooms", "recent-items"];
  const resolved = resolveDashboardModuleOrder(partialOrder);

  assert.equal(resolved[0], "rooms");
  assert.equal(resolved[1], "recent-items");
  assert.deepEqual(
    resolved.slice(2),
    registryKeys.filter((key) => key !== "rooms" && key !== "recent-items"),
  );
  assert.equal(resolved.length, registryKeys.length);
});

test("removed module ids are ignored without errors on order and visibility", () => {
  const visible = resolveVisibleDashboardModules(
    ["recent-items", "removed-module", "plan-lesson-photo"],
    ["ghost-module", "recent-items", "removed-module"],
  );

  assert.deepEqual(visible.map((module) => module.key), ["recent-items"]);
  assert.deepEqual(resolveVisibleDashboardModules([]), []);
  assert.deepEqual(resolveDashboardModuleOrder(["gone", "recent-items"])[0], "recent-items");
});

test("empty or missing module order resolves to registry default", () => {
  assert.deepEqual(resolveDashboardModuleOrder(null), registryKeys);
  assert.deepEqual(resolveDashboardModuleOrder(undefined), registryKeys);
  assert.deepEqual(resolveDashboardModuleOrder([]), registryKeys);
  assert.deepEqual(getDefaultDashboardModuleOrder(), registryKeys);
  assert.equal(isDefaultDashboardModuleOrder(null), true);
  assert.equal(isDefaultDashboardModuleOrder([]), true);
  assert.equal(isDefaultDashboardModuleOrder(registryKeys), true);
  assert.equal(
    isDefaultDashboardModuleOrder([...registryKeys].reverse()),
    false,
  );
});

test("ordered module list includes every known definition exactly once", () => {
  const ordered = resolveOrderedDashboardModules([
    "shopping-list",
    "rooms",
    "unknown-key",
  ]);

  assert.equal(ordered.length, registryKeys.length);
  assert.equal(ordered[0]?.key, "shopping-list");
  assert.equal(ordered[1]?.key, "rooms");
  assert.equal(new Set(ordered.map((module) => module.key)).size, ordered.length);
});

test("payload parsing rejects non-array payloads and non-string entries", () => {
  assert.equal(parseDashboardModuleKeysInput("recent-items").ok, false);
  assert.equal(parseDashboardModuleKeysInput({ modules: [] }).ok, false);
  assert.equal(parseDashboardModuleKeysInput(null).ok, false);
  assert.equal(parseDashboardModuleKeysInput(["recent-items", 42]).ok, false);
  assert.equal(
    parseDashboardModuleKeysInput([["recent-items"]]).ok,
    false,
  );
  assert.equal(parseDashboardModuleKeysInput([undefined]).ok, false);
});

test("payload parsing drops unknown ids and duplicates before saving and keeps order", () => {
  const parsed = parseDashboardModuleKeysInput([
    "activity",
    "recent-items",
    "unknown-module",
    "recent-items",
    "rooms",
  ]);

  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.ok ? parsed.moduleKeys : [], [
    "activity",
    "recent-items",
    "rooms",
  ]);

  const allUnknown = parseDashboardModuleKeysInput(["ghost-module"]);

  assert.equal(allUnknown.ok, true);
  assert.deepEqual(allUnknown.ok ? allUnknown.moduleKeys : [], []);
});

test("filter helper keeps known string keys only and dedupes", () => {
  assert.deepEqual(filterKnownDashboardModuleKeys([]), []);
  assert.deepEqual(
    filterKnownDashboardModuleKeys(["recent-items", "recent-items"]),
    ["recent-items"],
  );
  assert.deepEqual(filterKnownDashboardModuleKeys([1, null, true]), []);

  for (const definition of dashboardModuleDefinitions) {
    assert.equal(isKnownDashboardModuleKey(definition.key), true);
  }
  assert.equal(isKnownDashboardModuleKey("not-a-module"), false);
});

test("save update preserves the stored order when an older form omits module_order", () => {
  const update = resolveDashboardModuleOrderUpdate({
    orderFieldPresent: false,
    orderValues: [],
  });

  assert.deepEqual(update, { kind: "preserve" });
});

test("save update stores an explicit default order as an empty array", () => {
  const update = resolveDashboardModuleOrderUpdate({
    orderFieldPresent: true,
    orderValues: [...registryKeys],
  });

  assert.deepEqual(update, { kind: "set", moduleOrder: [] });
});

test("save update stores a valid custom order and drops unknown or duplicate keys", () => {
  const update = resolveDashboardModuleOrderUpdate({
    orderFieldPresent: true,
    orderValues: [
      "rooms",
      "ghost-module",
      "recent-items",
      "rooms",
      "activity",
    ],
  });

  assert.deepEqual(update, {
    kind: "set",
    moduleOrder: ["rooms", "recent-items", "activity"],
  });
});

test("save update treats an explicitly empty order field as a reset", () => {
  const update = resolveDashboardModuleOrderUpdate({
    orderFieldPresent: true,
    orderValues: [],
  });

  assert.deepEqual(update, { kind: "set", moduleOrder: [] });
});

test("save update rejects an untrusted order payload", () => {
  assert.deepEqual(
    resolveDashboardModuleOrderUpdate({
      orderFieldPresent: true,
      orderValues: ["recent-items", 42],
    }),
    { kind: "invalid" },
  );
});

function queuePreferencesQueries(
  responses: Array<DashboardPreferencesQueryResult | Error>,
) {
  const columnsSeen: string[] = [];
  const query: DashboardPreferencesQuery = async (columns) => {
    columnsSeen.push(columns);
    const response = responses.shift();

    if (!response) {
      throw new Error("Unexpected extra preferences query");
    }

    if (response instanceof Error) {
      throw response;
    }

    return response;
  };

  return { query, columnsSeen };
}

const missingColumnError = {
  code: "42703",
  message: 'column profile_dashboard_preferences.module_order does not exist',
};

test("missing-column detector accepts only unambiguous missing column errors", () => {
  assert.equal(isMissingModuleOrderColumnError(missingColumnError), true);
  assert.equal(
    isMissingModuleOrderColumnError({ code: "PGRST204", message: "schema cache" }),
    true,
  );
  assert.equal(
    isMissingModuleOrderColumnError({
      code: null,
      message: "column module_order does not exist",
    }),
    true,
  );
  assert.equal(
    isMissingModuleOrderColumnError({
      code: "42501",
      message: "permission denied for table profile_dashboard_preferences",
    }),
    false,
  );
  assert.equal(
    isMissingModuleOrderColumnError({
      code: "PGRST301",
      message: "JWT expired",
    }),
    false,
  );
  assert.equal(
    isMissingModuleOrderColumnError({
      code: null,
      message: "relation profile_dashboard_preferences does not exist",
    }),
    false,
  );
  assert.equal(isMissingModuleOrderColumnError(null), false);
});

test("healthy read uses one query with both columns", async () => {
  const { query, columnsSeen } = queuePreferencesQueries([
    {
      data: {
        visible_modules: ["recent-items"],
        module_order: ["rooms", "recent-items"],
      },
      error: null,
    },
  ]);

  const result = await readDashboardPreferences(query);

  assert.deepEqual(result, {
    ok: true,
    visibleModules: ["recent-items"],
    moduleOrder: ["rooms", "recent-items"],
    usedFallback: false,
  });
  assert.deepEqual(columnsSeen, ["visible_modules, module_order"]);
});

test("read falls back to visible_modules only when the new column is missing", async () => {
  const { query, columnsSeen } = queuePreferencesQueries([
    { data: null, error: missingColumnError },
    { data: { visible_modules: ["activity", "rooms"] }, error: null },
  ]);

  const result = await readDashboardPreferences(query);

  assert.deepEqual(result, {
    ok: true,
    visibleModules: ["activity", "rooms"],
    moduleOrder: null,
    usedFallback: true,
  });
  assert.deepEqual(columnsSeen, [
    "visible_modules, module_order",
    "visible_modules",
  ]);
});

test("read reports RLS and auth failures without falling back", async () => {
  const rls = queuePreferencesQueries([
    {
      data: null,
      error: { code: "42501", message: "permission denied" },
    },
  ]);

  assert.deepEqual(await readDashboardPreferences(rls.query), {
    ok: false,
    errorCode: "42501",
  });
  assert.deepEqual(rls.columnsSeen, ["visible_modules, module_order"]);

  const auth = queuePreferencesQueries([
    {
      data: null,
      error: { code: "PGRST301", message: "JWT expired" },
    },
  ]);

  assert.deepEqual(await readDashboardPreferences(auth.query), {
    ok: false,
    errorCode: "PGRST301",
  });
  assert.deepEqual(auth.columnsSeen, ["visible_modules, module_order"]);
});

test("read returns failure when the fallback query also fails", async () => {
  const { query, columnsSeen } = queuePreferencesQueries([
    { data: null, error: missingColumnError },
    { data: null, error: { code: "42501", message: "permission denied" } },
  ]);

  assert.deepEqual(await readDashboardPreferences(query), {
    ok: false,
    errorCode: "42501",
  });
  assert.deepEqual(columnsSeen, [
    "visible_modules, module_order",
    "visible_modules",
  ]);
});

test("healthy read with no preference row stays a single successful query", async () => {
  const { query, columnsSeen } = queuePreferencesQueries([
    { data: null, error: null },
  ]);

  assert.deepEqual(await readDashboardPreferences(query), {
    ok: true,
    visibleModules: null,
    moduleOrder: null,
    usedFallback: false,
  });
  assert.deepEqual(columnsSeen, ["visible_modules, module_order"]);
});
