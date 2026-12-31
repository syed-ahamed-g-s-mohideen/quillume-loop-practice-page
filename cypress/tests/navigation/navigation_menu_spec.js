import landingPage from '@pages/landingPage/landingPage';
import sections from '@testData/sections.json';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Navigation', () => {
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
            landingPage.configureNavigation({ section: label });
            landingPage.checkNavbar({ current: { label, id }, hash: `#${id}` });
        });
    });

    /**
     * Test Description: Verifies that no link is marked before the visitor has gone anywhere.
     */
    it('Marks no link at the top of the page', TEST_TAG_REGRESSION, () => {
        landingPage.checkLayout({ scrollY: 0 });
        landingPage.checkNavbar({ current: null, hash: '', theme: 'dark' });
    });

    /**
     * Test Description: Follows a link, returns with the logo and verifies that the page is at the top again.
     */
    it('Returns to the top from the logo', TEST_TAG_REGRESSION, () => {
        landingPage.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
        landingPage.configureNavigation({ isViaLogo: true });
        landingPage.checkLayout({ scrollY: 0 });
        landingPage.checkNavbar({ current: null, hash: '#home' });
    });

    /**
     * Test Description: Verifies that the first Tab press reaches the skip link, shows it and that Enter follows it.
     */
    it('Offers a skip link to keyboard users', TEST_TAG_REGRESSION, () => {
        landingPage.checkSkipLink({ isFollowed: true });
    });

    context('Small screen held sideways', { viewportWidth: 812, viewportHeight: 375 }, () => {
        /**
         * Test Description: Opens the menu on a short screen and verifies that every link can be reached.
         */
        it('Keeps the open menu on screen', TEST_TAG_REGRESSION, () => {
            landingPage.configureMenu({ isOpen: true });
            landingPage.checkNavbar({ isMenuFitting: true });
            landingPage.configureNavigation({ section: 'Buy' });
            landingPage.checkNavbar({ current: { label: 'Buy', id: 'pricing' }, hash: '#pricing' });
        });
    });

    context('Small screen', { viewportWidth: 375, viewportHeight: 812 }, () => {
        /**
         * Test Description: Opens the menu, follows a link and verifies that the menu closes.
         */
        it('Closes the menu after a link is chosen', TEST_TAG_REGRESSION, () => {
            // --- Step 1: The menu starts closed ---
            landingPage.checkNavbar({ isMenuOpen: false });

            // --- Step 2: Open it and follow a link ---
            landingPage.configureMenu({ isOpen: true });
            landingPage.configureNavigation({ section: 'Specs' });
            landingPage.checkNavbar({ isMenuOpen: false, current: { label: 'Specs', id: 'specs' }, hash: '#specs' });
        });

        /**
         * Test Description: Opens the menu, clicks the logo and verifies that the menu closes.
         */
        it('Closes the menu when the logo is clicked', TEST_TAG_REGRESSION, () => {
            // --- Step 1: The menu starts closed ---
            landingPage.checkNavbar({ isMenuOpen: false });

            // --- Step 2: Open it and click the logo ---
            landingPage.configureMenu({ isOpen: true });
            landingPage.configureNavigation({ isViaLogo: true });
            landingPage.checkNavbar({ isMenuOpen: false, current: null, hash: '#home' });
        });

        /**
         * Test Description: Opens and closes the menu with its button, by mouse and by keyboard.
         */
        it('Opens and closes the menu with its button', TEST_TAG_REGRESSION, () => {
            [
                { isOpen: true },
                { isOpen: false },
                { isOpen: true, via: 'Enter' },
                { isOpen: false, via: 'Space' },
            ].forEach((menu) => {
                landingPage.configureMenu(menu);
                landingPage.checkNavbar({ isMenuOpen: menu.isOpen });
            });
        });

        /**
         * Test Description: Follows a link, scrolls to another section without a mouse wheel and verifies the mark.
         */
        it('Marks the section on screen after scrolling on, phone', TEST_TAG_REGRESSION, () => {
            landingPage.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
            landingPage.checkNavbar({ current: { label: 'Specs', id: 'specs' } });
            landingPage.configureScroll({ to: 'section', id: 'models', offset: 100 });
            landingPage.checkNavbar({ current: { label: 'Models', id: 'models' } });
        });
    });

    context('Tall window', { viewportWidth: 1080, viewportHeight: 1800 }, () => {
        /**
         * Test Description: Follows every link on a tall screen where the last sections share the bottom, and
         * verifies each stays current.
         */
        it('Marks each clicked link even at the bottom of the page', TEST_TAG_REGRESSION, () => {
            sections.forEach(({ label, id }) => {
                landingPage.configureNavigation({ section: label });
                landingPage.checkNavbar({ current: { label, id }, hash: `#${id}` });
            });
            landingPage.configureNavigation({ section: 'Features' });
            landingPage.checkNavbar({ current: { label: 'Features', id: 'features' }, hash: '#features' });
        });

        /**
         * Test Description: Follows a link, scrolls up without a mouse wheel and verifies that the section on screen
         * is marked.
         */
        it('Marks the section on screen after scrolling on', TEST_TAG_REGRESSION, () => {
            landingPage.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
            landingPage.checkNavbar({ current: { label: 'Specs', id: 'specs' } });
            landingPage.configureScroll({ to: 'section', id: 'models', offset: 100 });
            landingPage.checkNavbar({ current: { label: 'Models', id: 'models' } });
            landingPage.configureScroll({ to: 'top' });
            landingPage.checkNavbar({ current: null });
        });
    });
});
