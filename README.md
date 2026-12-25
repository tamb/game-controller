# @tamb/gamecontroller

A Gameboy-style virtual controller skin, written as **React components** and also exported as **native custom elements** via [`@r2wc/core`](https://www.npmjs.com/package/@r2wc/core). Styles are plain CSS (with variables on `:host`) inside the shadow root.

The package is **ESM-only** (no CommonJS build). **`react` and `react-dom` are required even if you only use `<game-controller>` in HTML**, because each custom element mounts a React root.

## Installation

From the npm registry:

```bash
npm install @tamb/gamecontroller react react-dom
```

From a GitHub Release, install the built tarball attached by the **Release package** workflow (replace the version):

```bash
npm install https://github.com/tamb/game-controller/releases/download/v1.0.0-rc.1/tamb-gamecontroller-1.0.0-rc.1.tgz react react-dom
```

That tarball includes the built `dist/` files.

Peer dependencies: **React 18 or 19**. Node **20+** is required to build from source / run the toolchain.

See [CHANGELOG.md](CHANGELOG.md) for the public contract. **`1.x` will not remove `EVENTS.*` names or documented attributes without a major version.** Unknown attribute values keep the documented fallbacks (d-pad, `scale=usable`, `size=auto`, two face buttons).

## Usage

### React

Import from **`@tamb/gamecontroller/react`**. That entry does **not** call `customElements.define`, so it is safe next to other copies of the tags and is tree-shakeable.

```tsx
import {
  GameController,
  GcFaceButtons,
  GcJoystick,
} from "@tamb/gamecontroller/react";

export function App() {
  return (
    <GameController
      actions={4}
      vibrate
      hooks={{
        a(controller) {
          console.log("A pressed", controller);
        },
      }}
    >
      <GameController.Stage>
        <p>Stage content</p>
      </GameController.Stage>
      <GameController.LeftControl>
        <GcJoystick emitCardinal />
      </GameController.LeftControl>
      <GameController.Actions>
        <GcFaceButtons actions={4} />
      </GameController.Actions>
    </GameController>
  );
}
```

Do **not** server-render `<GameController>` or the custom elements. Capability helpers (`isFullscreenSupported`, `isHapticsSupported`) are SSR-safe. In Next.js / RSC, mark the UI as client-only (`"use client"` or `dynamic(..., { ssr: false })`).

Unnamed children still go to the **stage**. Omit a named region to keep the default control (`GcDpad` / `GcJoystick` from `leftControl`, `GcFaceButtons`, `GcAncillaryButtons`).

The same components are also available from the main entry (which **does** register tags), along with the web component classes and slot helpers (`GameController.Stage`, `GameController.LeftControl`, `GameController.Actions`, `GameController.Ancillaries`, `GAME_CONTROLLER_SLOTS`).

### Web component

Register the elements once (side effect of the **main** entry). You still need to install `react` and `react-dom`.

```ts
import "@tamb/gamecontroller";
```

Place it in HTML or create it in JavaScript:

```html
<game-controller actions="4">
  <div slot="stage">Stage content</div>
  <gc-joystick slot="left-control" emit-cardinal></gc-joystick>
</game-controller>
```

Named slots are **`stage`**, **`ancillaries`**, **`left-control`**, and **`actions`**. Empty slots keep the built-in controls.

```ts
import "@tamb/gamecontroller";
import type { GameControllerElement } from "@tamb/gamecontroller";

const el = document.createElement("game-controller") as GameControllerElement;
el.actions = 2;
el.vibrate = true;
el.hooks = {
  a(controller) {
    console.log("A pressed", controller);
  },
};
document.body.appendChild(el);
```

**iOS Safari:** `requestFullscreen()` and `navigator.vibrate` are often unavailable. The demo surfaces that with `getDemoCapabilityStatus()`.

### Layout and fullscreen

`<game-controller>` fills the **usable screen** — the visual viewport minus header / footer / side menus — via **`--gc-usable-height`** / **`--gc-usable-width`**. Those tokens default to **`100dvh` / `100dvw` minus `--gc-chrome-*`**. **`env(safe-area-inset-*)`** padding on the inner shell keeps controls off notches and home bars when the page uses **`viewport-fit=cover`**:

```html
<meta
  name="viewport"
  content="width=device-width, initial-scale=1, maximum-scale=1, viewport-fit=cover"
/>
```

The host uses **`touch-action: manipulation`** (buttons use **`none`**) and **`installDoubleTapZoomGuard`** so double-tapping / double-clicking does not zoom the page. CSS alone is not enough: WebKit ignores `touch-action` for hits inside shadow trees. The GitHub Pages demo also sets **`maximum-scale=1`** / **`user-scalable=no`**. The **stage** (screen) clips overflow and scrolls the slotted content inside the frame — tall HUD / log content cannot spill over the controls.

The **fullscreen** control calls **`this.requestFullscreen()`** on the element (not `<html>`), so **`:host(:fullscreen)`** fills the screen when the API succeeds. Escape exits fullscreen and keeps the layout in sync.

The shell switches layout with **`@media (orientation: landscape)`**. **Portrait:** **screen column** (stage then ancillary), then a **row** of d-pad/joystick and face buttons. **Landscape:** flexbox **`order`** plus **`display: contents`** on the hands strip yields **stick | screen column | face buttons** left to right, with **smaller size buckets** and **tighter insets** so the stage keeps the middle. Set **`left-control="joystick"`** on `<game-controller>` to swap the default d-pad for `<gc-joystick>`, or project your own control into the **`left-control`** slot (events remain **`gcjoystick:*`** / **`gcdpad:*`**).

**`scale="usable"`** (default) measures the visual viewport and any page chrome, then writes **`--gc-usable-*`** and **`--gc-chrome-*`** so the shell stays in the remaining space. Mark menus with **`data-gc-chrome="header"`** / **`"footer"`** (or **`"left"`** / **`"right"`**), use a previous-sibling **`<header>`** / next-sibling **`<footer>`**, or point at them with **`chrome-header`** / **`chrome-footer`** (CSS selector or pixel size, e.g. **`chrome-header="56"`**). Stage content (the Gameboy screen) is ignored. **`scale="none"`** turns off measurement so only the CSS tokens apply.

```html
<header data-gc-chrome="header">App menu</header>
<game-controller scale="usable" chrome-footer="48"></game-controller>
<footer data-gc-chrome="footer">Status</footer>
```

Static layouts can set the tokens without JS:

```css
game-controller {
  --gc-chrome-top: 56px;
  --gc-chrome-bottom: 48px;
}
```

Embedded hosts with a fixed height should set **`--gc-host-min-height: 100%`** and **`--gc-host-height: 100%`** on an ancestor (and give that chain a definite height) so `:host` does not insist on the usable viewport and overflow the panel. **`--gc-host-max-height`** defaults to the same value as **`--gc-host-height`** when set.

### Events

All interaction events bubble and are composed (usable from outside shadow DOM). Each `detail` includes `controller`, the host element.

Use the exported **`EVENTS`** object so listeners stay in sync with what the elements dispatch (for example `EVENTS.gameController.action.a`, `EVENTS.gcJoystick.move`). Per-hour clock events are built with **`gcJoystickClockHourEvent(n)`** (`n` is 1–12). For Storybook, **`SB_GAME_CONTROLLER_EVENTS`**, **`SB_GC_DPAD_EVENTS`**, and **`SB_GC_JOYSTICK_EVENTS`** are flat arrays derived from the same definitions.

Press events (`gcdpad:up`, `gcface:a`, `gamecontroller:dpad:up`, …) fire on **pointerdown** and on **d-pad hold-to-repeat**. Matching **`*:released`** events fire on pointerup / cancel (and on a keyboard/programmatic `click` with no prior pointer). Press `detail` includes **`repeat: boolean`** (`true` only for extra d-pad fires after the hold delay).

```ts
import { EVENTS } from "@tamb/gamecontroller";

el.addEventListener(EVENTS.gameController.dpad.up, (e) => {
  console.log((e as CustomEvent).detail);
});
```

| Event |
| --- |
| `gamecontroller:ancillary:fullscreen` (+ `:released`) |
| `gamecontroller:ancillary:select` (+ `:released`) |
| `gamecontroller:ancillary:start` (+ `:released`) |
| `gamecontroller:dpad:up` `gamecontroller:dpad:right` `gamecontroller:dpad:down` `gamecontroller:dpad:left` (+ each `:released`) |
| `gamecontroller:action:a` `gamecontroller:action:b` (two-button layout) (+ `:released`) |
| `gamecontroller:action:y` `gamecontroller:action:x` `gamecontroller:action:b` `gamecontroller:action:a` (four-button layout) (+ `:released`) |

`<game-controller>` embeds **`<gc-dpad>`**, **`<gc-ancillary-buttons>`**, and **`<gc-face-buttons>`**; d-pad / ancillary / face events also surface as the `gamecontroller:*` names below when handled by the shell.

#### `<gc-ancillary-buttons>` (standalone)

Row buttons emit **`gcancillary:fullscreen`**, **`gcancillary:select`**, **`gcancillary:start`** (and **`*:released`**) with `detail: { controller, id }` (`repeat` on press). Theme with **`--gc-ancillary-*`** on the host (same tokens as inside `<game-controller>`).

#### `<gc-face-buttons>` (standalone)

**`actions`** (`2` or `4`) sets the diamond vs pair layout. Emits **`gcface:a`** … **`gcface:y`** (and **`*:released`**) with `detail: { controller, button }` (`repeat` on press). Theme with **`--gc-action-*`** on the host.

#### `<gc-dpad>` (standalone)

Direction presses emit **`gcdpad:up`**, **`gcdpad:down`**, **`gcdpad:left`**, **`gcdpad:right`** with `detail: { controller, direction, repeat }`. Release emits **`gcdpad:up:released`** (same for other directions).

**Hold-to-repeat** (d-pad only; default **on**): after the initial press, wait **`repeat-delay`** (**400ms**) then fire the same press event every **`repeat-interval`** (**80ms**) until release. **`repeat="false"`** (also `0` / `off`) disables. Face and ancillary buttons do **not** auto-repeat. Haptics pulse on the **first** press only, not on repeats. `hooks` and `gamecontroller:dpad:*` **do** fire on repeats so movement works.

Inherits **`--gc-dpad-*`** variables from ancestors.

#### Keyboard

`<game-controller>` installs **`installGameControllerKeyboard`** by default (**`keyboard`** on; **`keyboard="false"`** to disable). Keys are handled on `window` (the host does not need focus). Typing in **`input` / `textarea` / `contenteditable`** is ignored. OS `keydown.repeat` is ignored; d-pad uses the same delay/interval as pointer hold.

Default map (overridable via `installGameControllerKeyboard(el, { map })`):

| Keys | Action |
| --- | --- |
| Arrows, **WASD** | D-pad (or joystick digital offset + cardinals when **`left-control="joystick"`**) |
| **K / J / I / U** | A / B / X / Y |
| **Enter** | Start |
| **Shift** | Select |

#### `<gc-joystick>` (standalone)

Pointer-drag joystick; knob snaps back on release.

**Always:** **`gcjoystick:pointerdown`** once when the user grabs the knob (detail: **`controller`**). **`gcjoystick:move`** — `detail` includes `controller`, normalized **`x`** / **`y`**, **`magnitude`** (0…1), **`angleDeg`** / **`angleRad`** (clockwise from **up**: 0° = up, 90° = right, …; `null` in dead zone), derived **`sectorId`**, **`cardinal`** (`up` \| `right` \| `down` \| `left` \| `none`), **`clockHour`** (1–12 with 12 at top), **`clockLabel`** (e.g. `6-oclock`).

**Optional edge events** (all default off):

| Attribute | Events |
| --- | --- |
| **`emit-cardinal`** | **`gcjoystick:cardinal:up`** … **`gcjoystick:cardinal:none`** — detail includes full snapshot + **`previousCardinal`**. |
| **`emit-sectors`** | **`gcjoystick:sector`** when **`sectorId`** changes — **`previousSectorId`**. |
| **`emit-clock`** | **`gcjoystick:clock`** when hour changes + **`gcjoystick:clock:{1–12}`** — **`previousHour`** / **`previousLabel`**. |

Also: **`dead-zone`** (default `0.12`), **`sectors-json`** (`[{ id, startDeg, endDeg }]`), or set **`sectors`** from JS. Default sectors are eight 45° compass wedges (`n`, `ne`, …). Theme with **`--gc-joystick-*`** on the host.

### API (`GameControllerElement`)

- **`actions`**: `2` | `4` — number of face buttons (attribute `actions`, reflected).
- **`vibrate`**: haptics via `navigator.vibrate` on taps, d-pad, ancillaries, joystick grab, and joystick **cardinal** changes where supported (default `true`). Toggle off in JS with `el.vibrate = false` or in HTML with **`vibrate="false"`** (also `0` or `off`). Repeats do **not** pulse.
- **`keyboard`**: window key mapper (default `true`). **`keyboard="false"`** disables. See Keyboard above.
- **`repeat`**: d-pad hold-to-repeat (default `true`). **`repeat="false"`** disables. **`repeatDelay`** / **`repeatInterval`** (attributes **`repeat-delay`** / **`repeat-interval`**) default to **400** / **80** milliseconds.
- **`leftControl`**: `"dpad"` (default) or `"joystick"` — attribute **`left-control`** swaps `<gc-dpad>` for `<gc-joystick>` with **`emit-cardinal`** enabled (listen for **`gcjoystick:*`**; no automatic **`gamecontroller:dpad:*`** mapping).
- **`scale`**: `"usable"` (default) or `"none"` — attribute **`scale`**. Usable mode sizes the host to the remaining visual viewport after header / footer menus (`measureUsableScreen` / `--gc-usable-height`). **`none`** (also `false` / `0` / `off`) leaves sizing to CSS tokens only.
- **`size`**: `"auto"` (default), `"small"`, `"normal"`, or `"large"` — attribute **`size`**. Auto picks a D-pad / stick / face-button cluster from the **short axis** (**small** if either axis is **≤360px**, **large** only when **both** are **≥600px**, otherwise **normal**). Portrait pixels are **120 / 165 / 198**; landscape remaps the same names to **100 / 140 / 168**. Axis, action diameter, and knob stay in the original 165px ratio. **`scale`** is how much of the screen the shell fills; **`size`** is how big the hands are.
- **`chromeHeader`** / **`chromeFooter`**: optional chrome sources — attributes **`chrome-header`** / **`chrome-footer`**. CSS selector, pixel size (`48` or `48px`), or (from JS/React) an element outside the controller. Auto-detects **`data-gc-chrome`** and sibling **`<header>`** / **`<footer>`** when omitted.
- **`hooks`**: optional `Partial<Record<GameControllerHookName, (controller) => void>>` keyed by `up` / `down` / `left` / `right`, `a` / `b` / `x` / `y`, `select` / `start` / `fullscreen`; not an HTML attribute. Hooks run on each press including d-pad repeats.

Fullscreen unlocks **`screen.orientation`** (when available) so the device can rotate into **landscape** while the controller is fullscreen.

### Theming (`--gc-*` CSS variables)

Set custom properties on `<game-controller>`. They apply on `:host` and drive colors, borders, and sizing inside the shadow tree. **Built-in defaults are neutral monochrome**: black text and outlines, white shell, face buttons, d-pad pads, and stick ring, transparent stage / ancillary fills unless you override them. `<gc-dpad>` and `<gc-joystick>` use the same idea when used alone.

`<gc-joystick>` defaults: white ring with a black circle stroke, white knob with black border, no drop shadow.

**Shell**

| Variable | Role |
| --- | --- |
| `--gc-shell-bg` | Outer layout background (“device body”) |
| `--gc-shell-border-width` / `--gc-shell-border-style` / `--gc-shell-border-color` | Shell outline pieces |
| `--gc-shell-border` | Shorthand (defaults compose from the three parts above) |
| `--gc-main-controls-bg` | Strip behind d-pad + face buttons (`transparent` by default) |
| `--gc-control-size` | D-pad / stick / face cluster width. Default follows **`size`** / short-axis buckets |
| `--gc-control-size-small` / `-normal` / `-large` | Bucket widths (portrait 120 / 165 / 198; landscape 100 / 140 / 168) |

**Stage (screen)**

| Variable | Role |
| --- | --- |
| `--gc-stage-bg` | Stage fill |
| `--gc-stage-border-width` / `--gc-stage-border-style` / `--gc-stage-border-color` | Stage frame pieces |
| `--gc-stage-border` | Shorthand |

**Face buttons (A/B or Y/X/B/A)**

| Variable | Role |
| --- | --- |
| `--gc-action-size` | Diameter (`calc` of `--gc-control-size` × 50 / 165 unless you override it) |
| `--gc-action-btn-bg` / `--gc-action-btn-color` | Default fill & label |
| `--gc-action-btn-border-width` / `-style` / `-color` | Default border pieces |
| `--gc-action-btn-border` | Default border shorthand |
| `--gc-action-btn-border-radius` | Usually `50%` |
| `--gc-action-btn-{1–4}-bg` / `-color` / `-border` | Optional per-button overrides |

**D-pad**

| Variable | Role |
| --- | --- |
| `--gc-dpad-axis` / `--gc-dpad-half` | Arm lengths in portrait; in **`orientation: landscape`**, `:host` maps axis from **`--gc-dpad-axis-landscape`** / **`--gc-dpad-half-landscape`** |
| `--gc-dpad-btn-bg` / `--gc-dpad-btn-color` | Shared pad styling |
| `--gc-dpad-btn-border-*` / `--gc-dpad-btn-border` | Border tokens |
| `--gc-dpad-btn-border-radius` | Corner radius |
| `--gc-dpad-btn-{up,right,down,left}-bg` / `-color` / `-border` | Optional per-direction overrides |

**Joystick (`<gc-joystick>` only)**

| Variable | Role |
| --- | --- |
| `--gc-joystick-ring-bg` | Disc behind knob |
| `--gc-joystick-ring-border` | Ring outline |
| `--gc-joystick-knob-bg` / `--gc-joystick-knob-border` | Knob |
| `--gc-joystick-knob-size` | Knob diameter |

**Ancillary row** (fullscreen / select / start)

| Variable | Role |
| --- | --- |
| `--gc-ancillary-btn-bg` / `--gc-ancillary-btn-color` | Fill & text |
| `--gc-ancillary-btn-border-*` / `--gc-ancillary-btn-border` | Border |
| `--gc-ancillary-btn-border-radius` | Corners |
| `--gc-ancillary-margin` / `--gc-ancillary-padding` | Spacing |

**Usable screen / chrome**

| Variable | Role |
| --- | --- |
| `--gc-usable-height` / `--gc-usable-width` | Remaining screen after chrome; default host min/max size (`calc(100dvh − chrome)` until `scale="usable"` writes pixels) |
| `--gc-chrome-top` / `--gc-chrome-bottom` | Header and footer menu bands (also written by usable scale) |
| `--gc-chrome-left` / `--gc-chrome-right` | Side menus |
| `--gc-host-min-height` / `--gc-host-height` / `--gc-host-max-height` | Embedded-host overrides (see Layout above) |

**Other**

| Variable | Role |
| --- | --- |
| `--gc-color-text` | Default text / `currentColor` baseline |
| `--gc-font-family` | Typography |
| `--gc-action-font-size` / `--gc-ancillary-font-size` | Button labels |
| `--gc-focus-ring-*` / `--gc-focus-ring` | `:focus-visible` outline |

Example (optional palette on top of the neutral defaults):

```css
game-controller {
  --gc-shell-bg: #0f0f0f;
  --gc-color-text: #fafafa;
  --gc-stage-bg: #1a1a1a;
  --gc-stage-border-color: #fafafa;
  --gc-action-btn-bg: #2a2a2a;
  --gc-action-btn-color: #fafafa;
  --gc-action-btn-border-color: #fafafa;
}
```

This replaces the previous Lit custom elements. Each view is a React component; `@r2wc/core` wraps it as a custom element so the HTML API stays the same.

## Development

Run [Storybook](https://storybook.js.org/) v10 (component playground):

```bash
npm install
npm run storybook
```

Stories under **Game controller**, **GC / D-pad**, and **GC / Joystick** include an **`sb-event-log`** panel that prints bubbling custom events (JSON `detail`, with `controller` shown as a tag name). Use **Portrait** / **Landscape** for the opinionated phone layouts (390×844 and 844×390), **Fill viewport (no event log)** for the usable screen, or **Usable screen (header + footer)** to see chrome subtracted.

The playground still mounts the **custom elements**; React apps should import from **`@tamb/gamecontroller/react`**.

### GitHub Pages demo

`npm run build:gh-pages` writes a static site to `dist-site/`:

- `/` — landing page with links to the demo, Storybook, credits, and the GitHub repository
- `/demo/` — full-viewport controller; the **stage screen** toggles presets (classic / action / analog / stick+A/B), left control, face-button count, and haptics, and shows **Fullscreen** / **Haptics** browser support status
- `/credits.html` — author, license, and acknowledgements
- `/storybook/` — component playground

Deployed from `.github/workflows/deploy-storybook.yml` on pushes to `main`.

Static build for docs deployment:

```bash
npm run build-storybook
```

Output is written to `storybook-static/`.

### Releasing

1. Set `version` in `package.json` to the version you are shipping.
2. Run **Release package** from the Actions tab and pass the tag `v` plus that version (for example `v1.0.0-rc.1`). The workflow lints, tests, builds, packs `tamb-gamecontroller-<version>.tgz`, creates the tag and GitHub Release when they are missing, and attaches the tarball.
3. Publishing a GitHub Release yourself also runs the same workflow, which then attaches the tarball to that release.

Lint and format with [Biome](https://biomejs.dev/) (TypeScript + CSS + JSON):

```bash
npm run lint
npm run lint:fix
```

## Testing

Unit tests use [Vitest](https://vitest.dev/) with [happy-dom](https://github.com/capricorn86/happy-dom). Browser smoke tests use [Playwright](https://playwright.dev/) (Chromium + WebKit):

```bash
npm test
npm run test:watch
npm run test:e2e
```
