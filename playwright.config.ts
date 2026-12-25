// Settings for writing tests. Runs that count are started by ai-test-flow, which sets
// retries, reporters, traces, pictures and videos itself and builds the masked report.
import { defineConfig, devices } from '@playwright/test';
import * as path from 'node:path';

export default defineConfig({
  testDir: path.join(__dirname, 'tests'),
  forbidOnly: true,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 30_000 },
  // Other reporters could store passwords or session headers.
  reporter: 'list',
  use: {
    baseURL: process.env['APP_URL'] ?? 'http://localhost:3000',
    actionTimeout: 30_000,
    navigationTimeout: 60_000,
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
  projects: [
    { name: 'setup', testMatch: '**/*.setup.ts' },
    {
      name: 'chatwoot',
      testMatch: '**/*.spec.ts',
      dependencies: ['setup'],
      use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
    },
  ],
});
