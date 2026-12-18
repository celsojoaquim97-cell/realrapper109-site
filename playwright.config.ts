import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  use: {
    baseURL: 'http://localhost:4321',
  },
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    env: {
      // '0' is Astro's documented opt-out: keep the server in the foreground so Playwright
      // manages it (while also suppressing agent auto-backgrounding); '1' marks a background server.
      ASTRO_DEV_BACKGROUND: '0',
    },
  },
});
