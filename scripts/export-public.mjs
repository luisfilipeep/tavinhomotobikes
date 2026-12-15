import { cpSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const name of [
  "index.html",
  "favicon.svg",
  "apple-touch-icon.png",
  "robots.txt",
  "css",
  "js",
  "imagens",
  "fontes",
]) {
  cpSync(join(root, name), join(out, name), { recursive: true });
}

console.log("public/");
