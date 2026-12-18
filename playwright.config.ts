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
      // Opt out of Astro's agent auto-backgrounding so Playwright can manage the server.
      ASTRO_DEV_BACKGROUND: '1',
    },
  },
});
