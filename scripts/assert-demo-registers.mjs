import { readFileSync } from "node:fs";
import { join } from "node:path";

const demoDir = join("dist-site", "demo");
const html = readFileSync(join(demoDir, "index.html"), "utf8");
const match = html.match(/src="([^"]*assets\/index-[^"]+\.js)"/);

if (!match) {
  console.error("Demo index.html does not reference a hashed index bundle.");
  process.exit(1);
}

const bundlePath = match[1].replace(/^\//, "").replace(/^game-controller\/demo\//, "");
const source = readFileSync(join(demoDir, bundlePath), "utf8");
const required = ["game-controller", "gc-dpad", "gc-face-buttons", "customElements"];
const missing = required.filter((token) => !source.includes(token));

if (missing.length > 0) {
  console.error(
    `Demo production bundle ${bundlePath} is missing controller registration (${missing.join(", ")}).`,
  );
  process.exit(1);
}

console.log(`Demo production bundle ${bundlePath} includes controller registration.`);
