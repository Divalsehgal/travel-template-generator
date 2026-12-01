import { defineConfig, devices } from '@playwright/test';

// End-to-end tests: a production build of the app, pointed at the Firebase emulators, driven in Chrome.
// `npm run e2e` starts the emulators and runs everything; nothing touches the real Firebase project.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false, // the flows share one emulator database and build on each other's data
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL,
    channel: 'chrome',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    { name: 'public', testMatch: /public\.spec\.ts/, use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    {
      name: 'agent',
      testMatch: /agent\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], channel: 'chrome', storageState: 'e2e/.auth/agent.json' },
    },
    {
      name: 'phone',
      testMatch: /phone\.spec\.ts/,
      dependencies: ['setup'],
      use: { ...devices['Pixel 7'], channel: 'chrome', storageState: 'e2e/.auth/agent.json' },
    },
  ],
  webServer: {
    command: 'npm run build -w @parao/web && npm run start -w @parao/web -- -p 3100',
    url: baseURL,
    timeout: 240_000,
    reuseExistingServer: !process.env.CI,
    env: {
      NEXT_DIST_DIR: '.next/e2e',
      SITE_URL: baseURL,
      // Placeholder config for a demo- project: the emulators accept it, and the real project is never reached
      VITE_FIREBASE_API_KEY: 'demo-key',
      VITE_FIREBASE_AUTH_DOMAIN: 'demo-parao.firebaseapp.com',
      VITE_FIREBASE_PROJECT_ID: 'demo-parao',
      VITE_FIREBASE_APP_ID: 'demo-app',
      VITE_FIREBASE_STORAGE_BUCKET: '',
      VITE_FIREBASE_MESSAGING_SENDER_ID: '',
      VITE_FIREBASE_MEASUREMENT_ID: '',
      VITE_FIREBASE_EMULATORS: '1',
      NEXT_PUBLIC_PLAUSIBLE_DOMAIN: '',
    },
  },
});
