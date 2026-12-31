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
         * Test Description: Only the followed link is marked.
         */
        it(`Marks "${label}" after following it`, TEST_TAG_SMOKE, () => {
            landingPage.configureNavigation({ section: label });
            landingPage.checkNavbar({ current: { label, id }, hash: `#${id}` });
        });
    });

    /**
     * Test Description: No link is marked at first.
     */
    it('Marks no link at the top of the page', TEST_TAG_REGRESSION, () => {
        landingPage.checkLayout({ scrollY: 0 });
        landingPage.checkNavbar({ current: null, hash: '', theme: 'dark' });
    });

    /**
     * Test Description: The logo returns to the top.
     */
    it('Returns to the top from the logo', TEST_TAG_REGRESSION, () => {
        landingPage.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
        landingPage.configureNavigation({ isViaLogo: true });
        landingPage.checkLayout({ scrollY: 0 });
        landingPage.checkNavbar({ current: null, hash: '#home' });
    });

    /**
     * Test Description: The skip link works by keyboard.
     */
    it('Offers a skip link to keyboard users', TEST_TAG_REGRESSION, () => {
        landingPage.checkSkipLink({ isFollowed: true });
    });

    context('Small screen held sideways', { viewportWidth: 812, viewportHeight: 375 }, () => {
        /**
         * Test Description: A short screen reaches every link.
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
         * Test Description: Following a link closes the menu.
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
         * Test Description: The logo closes the menu.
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
         * Test Description: The button opens and closes the menu.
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
         * Test Description: Scrolling moves the mark.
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
         * Test Description: Bottom sections stay marked.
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
         * Test Description: Scrolling up marks the section.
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
