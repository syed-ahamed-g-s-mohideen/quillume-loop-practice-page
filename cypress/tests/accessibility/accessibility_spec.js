import landingPage from '@pages/landingPage/landingPage';
import storePage from '@pages/storePage/storePage';
import models from '@testData/models.json';
import { TEST_TAG_ACCESSIBILITY } from '@utils/tags';

['dark', 'light'].forEach((theme) => {
    describe(`Accessibility: ${theme} theme`, () => {
        /**
         * Opens the page in the theme before each test, with everything shown.
         */
        beforeEach('Open the page', () => {
            landingPage.open({ motion: 'reduce' });
            landingPage.configureTheme({ theme });
            landingPage.checkNavbar({ theme });
        });

        /**
         * Test Description: Scans the whole page against WCAG 2.0, 2.1 and 2.2 A/AA with every impact failing.
         */
        it('Breaks no accessibility rule', TEST_TAG_ACCESSIBILITY, () => {
            landingPage.checkAccessibility();
        });

        /**
         * Test Description: Checks the text that sits on gradients, which the scan cannot judge.
         */
        it('Keeps text readable on the gradients', TEST_TAG_ACCESSIBILITY, () => {
            landingPage.checkAccessibility({ audit: 'gradients' });
        });

        /**
         * Test Description: Chooses another colour and model, presses Buy now and scans the page as it then is.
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
     * Test Description: Scans the pinned layout once entrance animations and initial reveal transitions settle.
     */
    it('Breaks no accessibility rule with the pinned layout', TEST_TAG_ACCESSIBILITY, () => {
        landingPage.open({ isSettled: true });
        landingPage.checkAccessibility();
    });
});
