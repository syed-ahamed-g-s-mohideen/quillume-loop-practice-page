import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Navigation', () => {
    const sections = [
        { label: 'Features', id: 'features' },
        { label: "What's new", id: 'whats-new' },
        { label: 'Colours', id: 'colours' },
        { label: 'Models', id: 'models' },
        { label: 'Specs', id: 'specs' },
        { label: 'Compare', id: 'compare' },
        { label: 'Reviews', id: 'reviews' },
        { label: 'Buy', id: 'pricing' },
    ];

    /**
     * Opens the page before each test.
     */
    beforeEach('Open the page', () => {
        landingPage.open();
    });

    sections.forEach(({ label, id }) => {
    /**
     * Test Description: Follows the link and verifies that only it is marked as current.
     */
        it(`Marks "${label}" after following it`, TEST_TAG_SMOKE, () => {
            landingPage.goToSection(label);
            landingPage.verifyCurrentSection(label, id);
        });
    });

    context('Small screen held sideways', { viewportWidth: 812, viewportHeight: 375 }, () => {
    /**
     * Test Description: Opens the menu on a short screen and verifies that every link can be reached.
     */
        it('Keeps the open menu on screen', TEST_TAG_REGRESSION, () => {
            landingPage.openMenu();
            landingPage.verifyMenuFits();
            landingPage.goToSection('Buy');
            landingPage.verifyCurrentSection('Buy', 'pricing');
        });
    });

    context('Small screen', { viewportWidth: 375, viewportHeight: 812 }, () => {
    /**
     * Test Description: Opens the menu, follows a link and verifies that the menu closes.
     */
        it('Closes the menu after a link is chosen', TEST_TAG_REGRESSION, () => {
            // --- Step 1: The menu starts closed ---
            landingPage.verifyMenuClosed();

            // --- Step 2: Open it and follow a link ---
            landingPage.openMenu();
            landingPage.goToSection('Specs');
            landingPage.verifyMenuClosed();
        });

        /**
         * Test Description: Opens the menu, clicks the logo and verifies that the menu closes.
         */
        it('Closes the menu when the logo is clicked', TEST_TAG_REGRESSION, () => {
            // --- Step 1: The menu starts closed ---
            landingPage.verifyMenuClosed();

            // --- Step 2: Open it and click the logo ---
            landingPage.openMenu();
            landingPage.clickLogo();
            landingPage.verifyMenuClosed();
        });
    });

    context('Tall window', { viewportWidth: 1080, viewportHeight: 1800 }, () => {
    /**
     * Test Description: Follows every link on a tall screen where the last sections share the bottom, and verifies each stays current.
     */
        it('Marks each clicked link even at the bottom of the page', TEST_TAG_REGRESSION, () => {
            sections.forEach(({ label, id }) => {
                landingPage.goToSection(label);
                landingPage.verifyCurrentSection(label, id);
            });
            landingPage.goToSection('Features');
            landingPage.verifyCurrentSection('Features', 'features');
        });

        /**
         * Test Description: Follows a link, scrolls up without a mouse wheel and verifies that the section on screen is marked.
         */
        it('Marks the section on screen after scrolling on', TEST_TAG_REGRESSION, () => {
            landingPage.goToSection('Specs');
            landingPage.waitForScrollEnd();
            landingPage.verifyCurrentSection('Specs', 'specs');
            landingPage.scrollToTop();
            landingPage.verifyNoCurrentSection();
        });
    });
});
