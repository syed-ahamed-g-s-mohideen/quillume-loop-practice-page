import { expect, test } from '@fixtures/uiTest';
import { findAccessibilityViolations, findWeakContrast } from '@utils/playwrightUtils';
import { TEST_TAG_REGRESSION } from '@utils/tags';

const THEMES = ['dark', 'light'] as const;

/** Text colours and both ends of the gradients they can sit on. */
const ON_GRADIENTS: [string, string][] = [
    ['--text', '--hero-glow'],
    ['--text', '--page'],
    ['--text-muted', '--hero-glow'],
    ['--text-muted', '--page'],
    ['--text', '--stage-glow'],
    ['--text', '--stage-edge'],
];

for (const theme of THEMES) {
    test.describe(`Accessibility: ${theme} theme`, () => {
        /**
         * Opens the page in the theme before each test, with everything shown.
         */
        test.beforeEach(async ({ landingPage, navbar }) => {
            await landingPage.openWithReducedMotion();
            if (theme === 'light') await navbar.switchTheme();
            await navbar.verifyTheme(theme);
        });

        /**
         * Test Description: Scans the whole page against WCAG 2.0, 2.1 and 2.2 A/AA with every impact failing.
         */
        test('Breaks no accessibility rule', TEST_TAG_REGRESSION, async ({ page }) => {
            expect(await findAccessibilityViolations(page)).toEqual([]);
        });

        /**
         * Test Description: Checks the text that sits on gradients, which the scan cannot judge.
         */
        test('Keeps text readable on the gradients', TEST_TAG_REGRESSION, async ({ page }) => {
            expect(await findWeakContrast(page, ON_GRADIENTS)).toEqual([]);
        });

        /**
         * Test Description: Scans a small screen with the menu open.
         */
        test('Breaks no rule in the open menu', TEST_TAG_REGRESSION, async ({ page, landingPage, navbar }) => {
            await landingPage.setWidth(375);
            await navbar.openMenu();

            expect(await findAccessibilityViolations(page)).toEqual([]);
        });
    });
}

test.describe('Accessibility: motion on', () => {
    /**
     * Test Description: Scans the pinned layout once entrance animations and initial reveal transitions settle.
     */
    test('Breaks no accessibility rule with the pinned layout', TEST_TAG_REGRESSION, async ({ page, landingPage }) => {
        await landingPage.open();
        await landingPage.waitForSettled();

        expect(await findAccessibilityViolations(page)).toEqual([]);
    });
});
