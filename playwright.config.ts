import { defineConfig, devices } from "@playwright/test";

const mobile = { viewport: { width: 390, height: 844 } };

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:4177",
    trace: "on-first-retry",
  },
  webServer: {
    // Production build: the Vite dev server does not tree-shake, so it missed a
    // Pages deploy where custom-element registration was dropped.
    // Bind IPv4: Vite 8 defaults to [::1], which Playwright's 127.0.0.1 check cannot reach.
    command:
      "npx vite build --config vite.demo.config.ts && npx vite preview --config vite.demo.config.ts --host 127.0.0.1 --port 4177 --strictPort",
    url: "http://127.0.0.1:4177/",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    env: {
      DEMO_BASE_PATH: "/",
      PLAYWRIGHT: "1",
    },
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], ...mobile },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"], ...mobile },
    },
  ],
});
