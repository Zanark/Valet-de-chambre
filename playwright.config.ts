import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  use: {
    baseURL: process.env.LIVE_URL || 'http://127.0.0.1:4178/Valet-de-chambre/',
    channel: process.env.CI ? 'chromium' : 'msedge',
    headless: true,
    viewport: { width: 1440, height: 1100 },
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
    screenshot: 'only-on-failure',
  },
  webServer: process.env.LIVE_URL ? undefined : {
    command: 'npm run dev -- --port 4178 --strictPort',
    url: 'http://127.0.0.1:4178/Valet-de-chambre/',
    reuseExistingServer: false,
  },
});
