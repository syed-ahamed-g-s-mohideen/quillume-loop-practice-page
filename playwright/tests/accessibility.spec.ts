import { expect, test } from '@fixtures/uiTest';
import accessibility from '@testData/accessibility.json' with { type: 'json' };
import models from '@testData/models.json' with { type: 'json' };
import { findAccessibilityViolations, findWeakContrast } from '@utils/playwrightUtils';
import { TEST_TAG_REGRESSION } from '@utils/tags';

const THEMES = ['dark', 'light'] as const;

/**
 * Text elements and their gradient ends.
 */
const ON_GRADIENTS = accessibility.onGradients as [string, string][];

for (const theme of THEMES) {
    test.describe(`Accessibility: ${theme} theme`, () => {
        /**
         * Opens the page in the theme.
         */
        test.beforeEach(async ({ landingPage, navbar }) => {
            await landingPage.open({ motion: 'reduce' });
            await navbar.configureTheme({ theme });
            await navbar.checkNavbar({ theme });
        });

        /**
         * Test Description: The page has no WCAG A or AA violation.
         */
        test('Breaks no accessibility rule', TEST_TAG_REGRESSION, async ({ page }) => {
            expect(await findAccessibilityViolations(page)).toEqual([]);
        });

        /**
         * Test Description: Text on gradients is readable.
         */
        test('Keeps text readable on the gradients', TEST_TAG_REGRESSION, async ({ page }) => {
            expect(ON_GRADIENTS).toHaveLength(12);
            expect(await findWeakContrast(page, ON_GRADIENTS)).toEqual([]);
        });

        /**
         * Test Description: The page passes after buying.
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
     * Test Description: The pinned layout passes the scan.
     */
    test('Breaks no accessibility rule with the pinned layout', TEST_TAG_REGRESSION, async ({ page, landingPage }) => {
        await landingPage.open({ isSettled: true });

        expect(await findAccessibilityViolations(page)).toEqual([]);
    });
});
