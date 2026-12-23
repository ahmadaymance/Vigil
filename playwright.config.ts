import { defineConfig } from "@playwright/test";

const production = process.env.VIGIL_PREVIEW === "1";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL: "http://127.0.0.1:3100", channel: "chrome", viewport: { width: 1440, height: 1000 } },
  webServer: { command: `npm run ${production ? "start" : "dev"} -- --hostname 127.0.0.1 --port 3100`, url: "http://127.0.0.1:3100", reuseExistingServer: !production && !process.env.CI, timeout: 60_000 },
});
