import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import { createHash } from "node:crypto";

const approved = await readFile(new URL("../docs/design/hauso/source/hauso-do-akceptacji.png", import.meta.url));
if (createHash("sha256").update(approved).digest("hex") !== "2084b92343b4ebd5221ce7cc755267f71f90c0e70c46fd381dd83e7c9aabccb8") {
  throw new Error("The approved complete logo export changed; review its geometry first");
}
// Remove only transparent canvas, leaving 4 source pixels of clear space.
// No resampling, font substitution, glyph tracing, or change to the symbol/name gap.
await sharp(approved).extract({ left: 59, top: 93, width: 1043, height: 239 }).png()
  .toBuffer().then(bytes => writeFile(new URL("../public/brand/hauso-logo.png", import.meta.url), bytes));

// Copy the approved A paths verbatim. Only the square artboard and color change.
const source = await readFile(new URL("../docs/design/hauso/source/hauso-do-akceptacji.svg", import.meta.url), "utf8");
const paths = source.match(/<path\b[^>]*\/>/g);
if (paths?.length !== 2) throw new Error("Expected the two approved symbol paths");
const symbol = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="28 28 200 200"><title>Hauso</title><g fill="#1e382e">${paths.join("")}</g></svg>\n`;
await writeFile(new URL("../public/brand/hauso-symbol.svg", import.meta.url), symbol);

// Opaque token-colored tile stays readable in both light and dark browser chrome.
const tile = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="28 28 200 200"><rect x="28" y="28" width="200" height="200" rx="32" fill="#1e382e"/><g fill="#f3f4e8">${paths.join("")}</g></svg>`;
const png = size => sharp(Buffer.from(tile)).resize(size, size).png().toBuffer();
await writeFile(new URL("../src/app/icon.png", import.meta.url), await png(512));
await writeFile(new URL("../src/app/apple-icon.png", import.meta.url), await png(180));

// PNG-compressed ICO entries at their native sizes, with a standard ICO header.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));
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
await writeFile(new URL("../src/app/favicon.ico", import.meta.url), Buffer.concat([directory, ...images]));
console.log("Generated Hauso logo, symbol, 16/32/48 favicon, 180 apple icon and 512 app icon.");
