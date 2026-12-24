/**
 * Regenerates every visual asset in the repository from the supplied logo and
 * the procedural source generators.
 *
 * Usage: npm run assets:build
 *
 * Requires Python 3 with pillow, numpy and scipy for the raster step, and
 * optional fontTools + brotli to typeset the social card with the site fonts.
 * The illustrated avatar / landscape step runs on the project's own sharp.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const python = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");

function run(label, command, args) {
  console.log(`\n[assets] ${label}`);
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit", env: process.env });
  if (result.error) {
    console.error(`[assets] Could not start "${command}": ${result.error.message}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`[assets] Step failed: ${label}`);
    process.exit(result.status ?? 1);
  }
}

const expected = [
  "public/images/hero-blood-moon.webp",
  "public/images/hero-blood-moon-mobile.webp",
  "public/images/about-katana.webp",
  "public/images/about-landscape.webp",
  "public/images/og-image.jpg",
  "public/logo/bl0odm0on-mark.webp",
  "public/logo/bl0odm0on-mark.png",
  "public/avatars/oxrob1n.webp",
  "public/fonts/bebas-neue-latin.woff2",
  "app/favicon.ico",
  "app/icon.png",
  "app/apple-icon.png",
];

run("Raster brand assets, textures and social card", python, ["scripts/build_pixel_assets.py"]);
run("Member portraits and landscape plate", process.execPath, ["scripts/build_svg_assets.mjs"]);

const missing = expected.filter((file) => !fs.existsSync(path.join(root, file)));
if (missing.length > 0) {
  console.error(`\n[assets] Missing expected output:\n${missing.map((file) => `  - ${file}`).join("\n")}`);
  process.exit(1);
}

console.log(`\n[assets] Done. Verified ${expected.length} key outputs.`);
