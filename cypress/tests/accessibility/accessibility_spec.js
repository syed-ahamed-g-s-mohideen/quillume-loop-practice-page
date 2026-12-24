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
         * Test Description: Scans the whole page for critical and serious problems.
         */
        it('Has no critical or serious problem', TEST_TAG_ACCESSIBILITY, () => {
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
