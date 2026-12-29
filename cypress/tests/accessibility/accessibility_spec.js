import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

['dark', 'light'].forEach((theme) => {
    describe(`Accessibility: ${theme} theme`, () => {
        /**
         * Opens the page in the theme before each test, with everything shown.
         */
        beforeEach('Open the page', () => {
            landingPage.openWithReducedMotion();
            if (theme === 'light') landingPage.switchTheme();
            landingPage.verifyTheme(theme);
        });

        /**
         * Test Description: Scans the whole page against WCAG 2.0, 2.1 and 2.2 A/AA with every impact failing.
         */
        it('Breaks no accessibility rule', TEST_TAG_ACCESSIBILITY, () => {
            landingPage.verifyAccessibility();
        });

        /**
         * Test Description: Checks the text that sits on gradients, which the scan cannot judge.
         */
        it('Keeps text readable on the gradients', TEST_TAG_ACCESSIBILITY, () => {
            landingPage.verifyGradientContrast();
        });

        context('Small screen', { viewportWidth: 375, viewportHeight: 812 }, () => {
        /**
         * Test Description: Scans the page with the menu open.
         */
            it('Has no problem in the open menu', TEST_TAG_ACCESSIBILITY, () => {
                landingPage.openMenu();
                landingPage.verifyAccessibility();
            });
        });
    });
});

describe('Accessibility: motion on', () => {
    /**
     * Test Description: Scans the pinned layout once entrance animations and initial reveal transitions settle.
     */
    it('Breaks no accessibility rule with the pinned layout', TEST_TAG_ACCESSIBILITY, () => {
        landingPage.open();
        landingPage.waitForSettled();
        landingPage.verifyAccessibility();
    });
});
