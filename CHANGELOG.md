# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- GitHub Release workflow that builds the library and attaches an installable npm tarball (`tamb-gamecontroller-<version>.tgz`).
- Manual **Release package** runs can create a missing tag and GitHub Release, then attach the tarball.

### Fixed

- Production demo and Storybook builds keep custom-element registration. `package.json` `sideEffects` listed only `dist/main.js`, so Vite dropped the source registration imports and the published controller never mounted.
- Demo stage keeps haptic feedback on when `vibrate` is omitted, and a short landscape screen scrolls instead of painting Browser support over the Credits links.
- Storybook preview fills the canvas (`100dvh` / `100dvw`). Portrait and Landscape viewport frames keep their declared size instead of shrinking until the layout flips, and a phone-width manager can scroll a frame that is wider than the window.

## [1.0.0] - 2026-08-30

### Added

- MIT `LICENSE` file and this changelog.
- Dual package entries: `@tamb/gamecontroller` registers custom elements; `@tamb/gamecontroller/react` does not.
- Typed `GameControllerHooks` and union props (`actions`, `leftControl`, `scale`, `size`).
- Press **released** events (`gcdpad:up:released`, `gcface:a:released`, `gamecontroller:dpad:up:released`, …).
- `repeat: boolean` on press event `detail`.
- D-pad hold-to-repeat (`repeat-delay` 400ms, `repeat-interval` 80ms; `repeat="false"` to disable).
- `installGameControllerKeyboard` and a `keyboard` attribute on `<game-controller>` (default on).
- Playwright Chromium + WebKit smoke tests.

### Changed

- Custom element `customElements.define` moved to `src/register.ts` (main entry only).
- TypeScript `strict` mode.
- `react` and `react-dom` remain required peers for HTML custom-element usage (`@r2wc/core` + `createRoot`).

## [1.0.0-alpha.2] - 2026-08-30

Pre-release of the React + `@r2wc/core` custom-element rewrite (usable-screen layout, joystick, theming, Storybook demo).
