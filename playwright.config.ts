import { defineConfig, devices } from '@playwright/test'

/**
 * E2E tests against the production build, run once per site:
 *  - `colorado` at http://localhost:4173
 *  - `california` at http://www.confluence-ca.org:4173 — Chromium maps that
 *    host to this machine, so the app and middleware see the real California
 *    hostname.
 * Both are served by scripts/e2e-server.mjs, which runs the real middleware.ts
 * over dist/ (vite preview can't do host-based routing).
 */
const PORT = 4173

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'colorado',
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${PORT}` },
    },
    {
      name: 'california',
      // Colorado's donate flows (Kady fund, programs) don't exist on California;
      // its own donate checks are in site.spec.ts.
      testIgnore: ['**/donate.spec.ts'],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: `http://www.confluence-ca.org:${PORT}`,
        launchOptions: {
          args: [
            '--host-resolver-rules=MAP www.confluence-ca.org 127.0.0.1, MAP confluence-ca.org 127.0.0.1',
            // Don't try https:// first for a plain-http test host.
            '--disable-features=HttpsUpgrades',
          ],
        },
      },
    },
  ],
  webServer: {
    // Build + serve the real production output so bundled CSS (the banner
    // suppression rules) and the prerendered per-site HTML are what's under test.
    command: `npm run build && node scripts/e2e-server.mjs ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
