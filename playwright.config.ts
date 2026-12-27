import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: Boolean(process.env['CI']),
  use: { baseURL: 'http://localhost:4321' },
  webServer: {
    command: 'pnpm preview',
    env: { DIST_DIR: 'dist-test' },
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env['CI'],
  },
  projects: [320, 768, 1280].map((width) => ({
    name: `${width}px`,
    use: { browserName: 'chromium' as const, viewport: { width, height: 800 } },
  })),
});
