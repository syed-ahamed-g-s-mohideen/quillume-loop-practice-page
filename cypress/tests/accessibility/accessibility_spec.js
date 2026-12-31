import landingPage from '@pages/landingPage/landingPage';
import storePage from '@pages/storePage/storePage';
import models from '@testData/models.json';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

['dark', 'light'].forEach((theme) => {
    describe(`Accessibility: ${theme} theme`, () => {
        /**
         * Opens the page in the theme.
         */
        beforeEach('Open the page', () => {
            landingPage.open({ motion: 'reduce' });
            landingPage.configureTheme({ theme });
            landingPage.checkNavbar({ theme });
        });

        /**
         * Test Description: The page has no WCAG A or AA violation.
         */
        it('Breaks no accessibility rule', TEST_TAG_ACCESSIBILITY, () => {
            landingPage.checkAccessibility();
        });

        /**
         * Test Description: Text on gradients is readable.
         */
        it('Keeps text readable on the gradients', TEST_TAG_ACCESSIBILITY, () => {
            landingPage.checkAccessibility({ audit: 'gradients' });
        });

        /**
         * Test Description: The page passes after buying.
         */
        it('Breaks no rule after a choice and Buy now', TEST_TAG_ACCESSIBILITY, () => {
            storePage.configurePhone({ colour: 'Coral', model: models[2].id, isBought: true });
            storePage.checkBuyPanel({ model: models[2] });
            landingPage.checkAccessibility();
        });

        context('Small screen', { viewportWidth: 375, viewportHeight: 812 }, () => {
            /**
             * Test Description: Scans the page with the menu open.
             */
            it('Has no problem in the open menu', TEST_TAG_ACCESSIBILITY, () => {
                landingPage.configureMenu({ isOpen: true });
                landingPage.checkAccessibility();
            });
        });
    });
});

describe('Accessibility: motion on', () => {
    /**
     * Test Description: The pinned layout passes the scan.
     */
    it('Breaks no accessibility rule with the pinned layout', TEST_TAG_ACCESSIBILITY, () => {
        landingPage.open({ isSettled: true });
        landingPage.checkAccessibility();
    });
});
