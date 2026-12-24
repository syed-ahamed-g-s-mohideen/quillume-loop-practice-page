import { defineConfig, devices } from '@playwright/test';

const SITE_URL = 'http://127.0.0.1:4173';

/**
 * A browser project.
 * @param name - Project name.
 * @param device - Device to copy.
 * @returns The project.
 */
function browser(name: string, device: keyof typeof devices) {
    return { name, use: { ...devices[device] } };
}

export default defineConfig({
    testDir: './playwright/tests',
    fullyParallel: true,
    // Firefox and WebKit can be slow on a busy machine.
    timeout: 60_000,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 2 : 4,
    reporter: [[process.env.CI ? 'github' : 'list'], ['html', { open: 'never' }]],
    use: {
        baseURL: SITE_URL,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },
    webServer: { command: 'npm run app', url: SITE_URL, reuseExistingServer: !process.env.CI },
    projects: [browser('chromium', 'Desktop Chrome'), browser('firefox', 'Desktop Firefox'), browser('webkit', 'Desktop Safari'), browser('mobile', 'Pixel 7')],
});
