import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const dir = dirname(fileURLToPath(import.meta.url));

describe("package entries", () => {
  it("main entry registers custom elements", () => {
    const src = readFileSync(join(dir, "index.ts"), "utf8");
    expect(src).toMatch(/registerGameControllerElements\(\)/);
  });

  it("marks registration modules as side effects", () => {
    const pkg = JSON.parse(readFileSync(join(dir, "..", "package.json"), "utf8")) as {
      sideEffects: string[];
    };
    expect(pkg.sideEffects).toEqual(
      expect.arrayContaining([
        "./dist/main.js",
        "./src/index.ts",
        "./src/register.ts",
        "./src/components/story-event-log/register.ts",
      ]),
    );
  });

  it("react entry does not import register", () => {
    const src = readFileSync(join(dir, "react.ts"), "utf8");
    expect(src).not.toMatch(/register/);
  });
});
