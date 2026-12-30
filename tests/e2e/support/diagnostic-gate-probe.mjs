import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { publishDiagnostics, writeZip } from "./sanitize-diagnostics.mjs";

// Synthetic invalid input: this process must fail and remove its output.
const root = resolve("test-results/security-gate-probe");
await mkdir(join(root, "failure"), { recursive: true });
await writeFile(join(root, "e2e-results.json"), JSON.stringify({ suites: [] }));
await writeZip(join(root, "failure", "trace.zip"), [{ name: "0.trace", data: "not-json-synthetic" }]);
await publishDiagnostics(root, join(root, "safe-diagnostics", "probe"), {});
