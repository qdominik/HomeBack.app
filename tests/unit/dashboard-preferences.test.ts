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
  resolveOrderedDashboardModules,
  resolveVisibleDashboardModules,
} from "../../src/lib/dashboard/dashboard-preferences";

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
