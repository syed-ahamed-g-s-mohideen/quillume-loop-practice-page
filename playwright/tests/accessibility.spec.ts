import { expect, test } from '@fixtures/uiTest';
import accessibility from '@testData/accessibility.json' with { type: 'json' };
import models from '@testData/models.json' with { type: 'json' };
import { findAccessibilityViolations, findWeakContrast } from '@utils/playwrightUtils';
import { TEST_TAG_REGRESSION } from '@utils/tags';

const THEMES = ['dark', 'light'] as const;

/**
 * Actual text elements and both ends of the gradients they sit on.
 */
const ON_GRADIENTS = accessibility.onGradients as [string, string][];

for (const theme of THEMES) {
    test.describe(`Accessibility: ${theme} theme`, () => {
        /**
         * Opens the page in the theme before each test, with everything shown.
         */
        test.beforeEach(async ({ landingPage, navbar }) => {
            await landingPage.open({ motion: 'reduce' });
            await navbar.configureTheme({ theme });
            await navbar.checkNavbar({ theme });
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
            expect(ON_GRADIENTS).toHaveLength(12);
            expect(await findWeakContrast(page, ON_GRADIENTS)).toEqual([]);
        });

        /**
         * Test Description: Chooses another colour and model, presses Buy now and scans the page as it then is.
         */
        test('Breaks no rule after a choice and Buy now', TEST_TAG_REGRESSION, async ({ page, storePage }) => {
            await storePage.configurePhone({ colour: 'Coral', model: models[2].id, isBought: true });
            await storePage.checkBuyPanel({ model: models[2] });

            expect(await findAccessibilityViolations(page)).toEqual([]);
        });

        /**
         * Test Description: Scans a small screen with the menu open.
         */
        test('Breaks no rule in the open menu', TEST_TAG_REGRESSION, async ({ page, landingPage, navbar }) => {
            await landingPage.configureViewport({ width: 375 });
            await navbar.configureMenu({ isOpen: true });
            await navbar.checkNavbar({ isMenuOpen: true });

            expect(await findAccessibilityViolations(page)).toEqual([]);
        });
    });
}

test.describe('Accessibility: motion on', () => {
    /**
     * Test Description: Scans the pinned layout once entrance animations and initial reveal transitions settle.
     */
    test('Breaks no accessibility rule with the pinned layout', TEST_TAG_REGRESSION, async ({ page, landingPage }) => {
        await landingPage.open({ isSettled: true });

        expect(await findAccessibilityViolations(page)).toEqual([]);
    });
});
