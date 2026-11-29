import { defineConfig, devices } from '@playwright/test';

const baseURL = 'http://127.0.0.1:3100';
export default defineConfig({
  testDir: 'e2e',
  use: { baseURL, launchOptions: { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' } },
  ],
  webServer: { command: 'npm run start -- --hostname 127.0.0.1 --port 3100', url: baseURL },
});
