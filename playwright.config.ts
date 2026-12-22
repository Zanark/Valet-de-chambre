import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: Boolean(process.env.CI),
  workers: 1,
  retries: 0,
  use: {
    baseURL: process.env.LIVE_URL || 'http://127.0.0.1:4178/Valet-de-chambre/',
    channel: process.env.CI ? 'chromium' : 'msedge',
    headless: true,
    viewport: { width: 1440, height: 1100 },
    screenshot: 'only-on-failure',
  },
  webServer: process.env.LIVE_URL ? undefined : {
    command: process.env.CI || process.env.VALET_TEST_BUILD
      ? 'npm run preview -- --port 4178 --strictPort'
      : 'npm run dev -- --port 4178 --strictPort',
    url: 'http://127.0.0.1:4178/Valet-de-chambre/',
    reuseExistingServer: false,
  },
});
