import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";

// Resolve the renderer through its declared consumer, rather than a hoisted
// transitive dependency. package-lock.json pins this exact bundled renderer.
const requireFromNext = createRequire(import.meta.resolve("next/package.json"));
const sharp = requireFromNext("sharp");
const check = process.argv.includes("--check");
const root = new URL("../", import.meta.url);
const sourceRoot = new URL("docs/design/hauso/source/", root);
const hash = bytes => createHash("sha256").update(bytes).digest("hex");
const manifest = JSON.parse(await readFile(new URL("approved-assets.json", sourceRoot), "utf8"));
for (const name of ["sharp", "vips", "rsvg"]) {
  if (sharp.versions[name] !== manifest.renderer[name]) throw new Error(`Unexpected ${name} renderer: ${sharp.versions[name]}`);
}
const verified = async (name, expected) => {
  const bytes = await readFile(new URL(name, sourceRoot));
  if (hash(bytes) !== expected) throw new Error(`Source changed: ${name}`);
  return bytes;
};
const owner = await verified(manifest.ownerSvg, manifest.ownerSvgSha256);
const wordmark = await verified(manifest.wordmarkPng, manifest.wordmarkPngSha256);
const reference = await verified(manifest.referencePng, manifest.referencePngSha256);
const source = owner.toString("utf8");
const paths = [...source.matchAll(/<g transform="([^"]+)">\s*<path d="([^"]+)"[^>]*\/>\s*<\/g>/g)];
if (paths.length !== 2) throw new Error("Expected the two exact owner path/transform pairs");
// Both d and transform are copied verbatim, including the owner's second-arm
// offset. No inferred rotation, thinning, or replacement curve is introduced.
const geometry = paths.map(p => `<g transform="${p[1]}"><path d="${p[2]}" fill-rule="nonzero"/></g>`).join("");
const { width, height, viewBox } = manifest.canvas;
const svg = inside => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}">${inside}</svg>`);
const symbolRaw = await sharp(svg(`<g fill="#20382d">${geometry}</g>`)).ensureAlpha().raw().toBuffer();
const wordRaw = await sharp(wordmark).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const region = manifest.wordmark.region;
if (wordRaw.info.width !== region.width || wordRaw.info.height !== region.height) throw new Error("Wordmark dimensions changed");
// The two source regions do not overlap. Copy whole-word RGBA pixels directly,
// preserving their original antialiasing and the SVG's exact placement.
for (let row = 0; row < region.height; row++) {
  const start = row * region.width * 4;
  wordRaw.data.copy(symbolRaw, ((region.top + row) * width + region.left) * 4, start, start + region.width * 4);
}
const referenceRaw = await sharp(reference).ensureAlpha().raw().toBuffer();
if (!symbolRaw.equals(referenceRaw)) throw new Error("Assembly differs from the owner reference RGBA pixels");
const logo = await sharp(symbolRaw, { raw: { width, height, channels: 4 } }).extract(manifest.logoRegion).png().toBuffer();
const symbol = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="59 8 140 140"><title>Hauso</title><g fill="#1e382e">${geometry}</g></svg>\n`);
const tile = rounded => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="140" height="140" viewBox="59 8 140 140"><rect x="59" y="8" width="140" height="140"${rounded ? ' rx="22.4"' : ""} fill="#1e382e"/><g fill="#f3f4e8">${geometry}</g></svg>`);
const png = (size, rounded = true) => sharp(tile(rounded)).resize(size, size).png().toBuffer();
const appIcon = await png(512);
// Apple applies its own mask. Deliver a full opaque square, with no rounded
// corners in the source and verify every decoded alpha value explicitly.
const appleIcon = await png(180, false);
const appleRaw = await sharp(appleIcon).ensureAlpha().raw().toBuffer();
for (let i = 3; i < appleRaw.length; i += 4) if (appleRaw[i] !== 255) throw new Error("Apple icon is not fully opaque");
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(size => png(size)));
const directory = Buffer.alloc(6 + sizes.length * 16);
directory.writeUInt16LE(1, 2);
directory.writeUInt16LE(sizes.length, 4);
let offset = directory.length;
images.forEach((bytes, i) => {
  const entry = 6 + i * 16;
  directory[entry] = directory[entry + 1] = sizes[i];
  directory.writeUInt16LE(1, entry + 4);
  directory.writeUInt16LE(32, entry + 6);
  directory.writeUInt32LE(bytes.length, entry + 8);
  directory.writeUInt32LE(offset, entry + 12);
  offset += bytes.length;
});
const outputs = new Map([
  ["public/brand/hauso-logo.png", logo],
  ["public/brand/hauso-symbol.svg", symbol],
  ["src/app/icon.png", appIcon],
  ["src/app/apple-icon.png", appleIcon],
  ["src/app/favicon.ico", Buffer.concat([directory, ...images])],
]);
const checksums = Buffer.from([...outputs].map(([path, bytes]) => `${hash(bytes)}  ${path}`).join("\n") + "\n");
outputs.set("docs/design/hauso/exports.sha256", checksums);
for (const [path, bytes] of outputs) {
  if (check) {
    if (!(await readFile(new URL(path, root))).equals(bytes)) throw new Error(`Stale export: ${path}`);
  } else {
    await writeFile(new URL(path, root), bytes);
  }
}
console.log(`Hauso ${check ? "verified" : "generated"}: owner geometry, frozen Constantia wordmark, Apple 180x180 alpha=255, icon 512, ICO 16/32/48. Renderer sharp ${sharp.versions.sharp}.`);
