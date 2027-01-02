import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

// Two servers: the real app (without a database key, so nothing can be saved), and a harness with an in-memory atlas.
const APP = "http://127.0.0.1:8099";
const HARNESS = "http://127.0.0.1:8098";
const installed = "/opt/pw-browsers/chromium";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env["CI"],
  retries: 0,
  workers: process.env["CI"] ? 2 : 4,
  reporter: process.env["CI"] ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    screenshot: "only-on-failure",
    launchOptions: existsSync(installed) ? { executablePath: installed } : {},
  },
  projects: [
    {
      name: "app",
      testMatch: [
        "app.spec.ts",
        "experiment.spec.ts",
        "chapters.spec.ts",
        "living-atlas.spec.ts",
        "studio.spec.ts",
      ],
      use: { baseURL: APP },
    },
    { name: "group", testMatch: "group.spec.ts", use: { baseURL: HARNESS } },
  ],
  webServer: [
    {
      command: "bunx vite dev --host 127.0.0.1 --port 8099 --strictPort",
      url: `${APP}/robots.txt`,
      reuseExistingServer: !process.env["CI"],
    },
    {
      command:
        "bunx vite --config e2e/harness/vite.config.ts --host 127.0.0.1 --port 8098 --strictPort",
      url: HARNESS,
      reuseExistingServer: !process.env["CI"],
    },
  ],
});
