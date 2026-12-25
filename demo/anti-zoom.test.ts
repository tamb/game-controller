import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const here = dirname(fileURLToPath(import.meta.url));

describe("demo anti-zoom page contract", () => {
  it("locks the viewport so mobile browsers cannot double-tap zoom", () => {
    const html = readFileSync(join(here, "index.html"), "utf8");
    expect(html).toMatch(/maximum-scale=1/);
    expect(html).toMatch(/minimum-scale=1/);
    expect(html).toMatch(/user-scalable=no/);
  });

  it("disables default touch gestures on the page chrome", () => {
    const css = readFileSync(join(here, "demo.css"), "utf8");
    expect(css).toMatch(/html,\s*body\s*\{[^}]*touch-action:\s*none/);
    expect(css).toMatch(/\.demo-stage-host \*\s*\{[^}]*touch-action:\s*none/);
    expect(css).toMatch(/\.stage-screen\s*\{[^}]*touch-action:\s*pan-y/);
  });

  it("does not theme the controller chrome; stage keeps its own colors", () => {
    const css = readFileSync(join(here, "demo.css"), "utf8");
    expect(css).not.toMatch(/--gc-shell-bg:/);
    expect(css).not.toMatch(/--gc-dpad-btn-bg:/);
    expect(css).not.toMatch(/--gc-joystick-ring-bg:/);
    expect(css).not.toMatch(/--gc-action-btn-bg:/);
    expect(css).not.toMatch(/--gc-ancillary-btn-bg:/);
    expect(css).toMatch(/body\s*\{[^}]*background:\s*#ffffff/);
    expect(css).toMatch(/\.stage-screen\s*\{[^}]*background:/);
  });

  it("installs the double-tap zoom guard on the document", () => {
    const main = readFileSync(join(here, "main.ts"), "utf8");
    expect(main).toMatch(/installDoubleTapZoomGuard\(document\)/);
  });

  it("keeps haptics on when the vibrate attribute is omitted", () => {
    const main = readFileSync(join(here, "main.ts"), "utf8");
    expect(main).toMatch(/getAttribute\("vibrate"\) !== "false"/);
    expect(main).toMatch(/controller\.vibrate !== false/);
  });

  it("locks the demo host to the dynamic viewport", () => {
    const css = readFileSync(join(here, "demo.css"), "utf8");
    expect(css).toMatch(/\.demo-stage-host\s*\{[^}]*height:\s*100dvh/);
    expect(css).toMatch(/\.demo-stage-host\s*\{[^}]*max-height:\s*100dvh/);
    expect(css).toMatch(/\.demo-stage-host game-controller\s*\{[^}]*height:\s*100%/);
  });

  it("lets Storybook stories fill the preview and keeps device frames from shrinking", () => {
    const preview = readFileSync(join(here, "..", ".storybook", "preview-head.html"), "utf8");
    const manager = readFileSync(join(here, "..", ".storybook", "manager-head.html"), "utf8");
    expect(preview).toMatch(/min-height:\s*100dvh/);
    expect(preview).toMatch(/min-width:\s*100dvw/);
    expect(manager).toMatch(/\[data-scale\]\s*\{[^}]*flex-shrink:\s*0/);
    expect(manager).toMatch(/#storybook-preview-wrapper\s*\{[^}]*overflow:\s*auto/);
  });

  it("lets a short landscape stage scroll instead of overlapping the nav", () => {
    const css = readFileSync(join(here, "demo.css"), "utf8");
    expect(css).toMatch(/\.stage-screen__panel\s*\{[^}]*flex:\s*1 0 auto/);
    expect(css).toMatch(/\.stage-screen\s*\{[^}]*overflow:\s*auto/);
  });
});
