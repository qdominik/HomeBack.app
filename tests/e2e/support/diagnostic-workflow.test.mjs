import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("workflow publishes only gated sanitized outputs or the synthetic gate probe", async () => {
  const workflow = await readFile(new URL("../../../.github/workflows/ci.yml", import.meta.url), "utf8");
  const uploads = [...workflow.matchAll(/      - name: ([^\n]+)\n([\s\S]*?)(?=\n      - name:|\n  [a-z]+:|$)/g)]
    .filter((match) => match[2].includes("uses: actions/upload-artifact@"));
  assert.equal(uploads.length, 4);
  for (const match of uploads) {
    if (match[1].trim() === "Upload sanitized E2E diagnostics") {
      assert.match(match[2], /steps\.diagnostics_main\.outcome == 'success'/);
      assert.match(match[2], /path: test-results\/safe-diagnostics\/main\//);
    } else if (match[1].trim() === "Upload sanitized kill-switch diagnostics") {
      assert.match(match[2], /steps\.diagnostics_kill_switch\.outcome == 'success'/);
      assert.match(match[2], /path: test-results\/safe-diagnostics\/kill-switch\//);
    } else if (match[1].trim() === "Upload sanitized synthetic failure diagnostics") {
      assert.match(match[2], /steps\.synthetic_diagnostics\.outcome == 'success'/);
      assert.match(match[2], /path: test-results\/safe-diagnostics\/synthetic\//);
    } else if (match[1].trim() === "Upload controlled diagnostics") {
      assert.match(match[2], /steps\.diagnostic_probe\.outcome == 'success'/);
      assert.match(match[2], /path: test-results\/security-gate-probe\/safe-diagnostics\/probe\//);
    } else assert.fail("Unexpected upload path");
  }
  assert.match(workflow, /steps\.diagnostic_probe_upload\.outcome }}" = skipped/);
});
