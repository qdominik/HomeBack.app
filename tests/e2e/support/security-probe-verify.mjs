import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { readZip } from "./sanitize-diagnostics.mjs";

const root = resolve("test-results/safe-diagnostics/synthetic");
const marker = "SYNTHETIC_PROBE_ONLY";
const files = (await readdir(root)).sort();
if (JSON.stringify(files) !== JSON.stringify(["README.txt", "attempts.json", "trace-1.zip"])) throw new Error("Unexpected synthetic diagnostic files");
for (const name of files) {
  if (name.includes(marker)) throw new Error("Synthetic marker in filename");
  if (name.endsWith(".zip")) {
    const entries = await readZip(join(root, name), { metadataOnly: false });
    if (!entries.some((entry) => entry.name.endsWith(".trace"))) throw new Error("Missing synthetic trace");
    for (const entry of entries) if (entry.name.includes(marker) || entry.data.includes(marker)) throw new Error("Synthetic marker in trace");
  } else if ((await readFile(join(root, name))).includes(marker)) throw new Error("Synthetic marker in summary");
}
