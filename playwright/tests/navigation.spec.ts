import { test } from '@fixtures/uiTest';
import sections from '@testData/sections.json' with { type: 'json' };
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Navigation', () => {
    /**
     * Opens the page before each test.
     */
    test.beforeEach(async ({ landingPage }) => {
        await landingPage.open();
    });

    for (const { label, id } of sections) {
        /**
         * Test Description: Only the followed link is marked.
         */
        test(`Marks "${label}" after following it`, TEST_TAG_SMOKE, async ({ navbar }) => {
            await navbar.configureNavigation({ section: label });
            await navbar.checkNavbar({ current: { label, id }, hash: `#${id}` });
        });
    }

    /**
     * Test Description: No link is marked at first.
     */
    test('Marks no link at the top of the page', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.checkLayout({ scrollY: 0 });
        await navbar.checkNavbar({ current: null, hash: '', theme: 'dark' });
    });

    /**
     * Test Description: The logo returns to the top.
     */
    test('Returns to the top from the logo', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await navbar.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
        await navbar.configureNavigation({ isViaLogo: true });
        await landingPage.checkLayout({ scrollY: 0 });
        await navbar.checkNavbar({ current: null, hash: '#home' });
    });

    /**
     * Test Description: The skip link works by keyboard.
     */
    test('Offers a skip link to keyboard users', TEST_TAG_REGRESSION, async ({ landingPage, browserName }) => {
        test.skip(browserName === 'webkit', 'Safari moves focus to links only with a setting turned on');

        await landingPage.checkSkipLink({ isFollowed: true });
    });
});

test.describe('Navigation: small screen', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    /**
     * Opens the page with the menu closed.
     */
    test.beforeEach(async ({ landingPage, navbar }) => {
        await landingPage.open();
        await navbar.checkNavbar({ isMenuOpen: false });
    });

    /**
     * Test Description: Following a link closes the menu.
     */
    test('Closes the menu after a link is chosen', TEST_TAG_REGRESSION, async ({ navbar }) => {
        await navbar.configureMenu({ isOpen: true });
        await navbar.configureNavigation({ section: 'Specs' });
        await navbar.checkNavbar({ isMenuOpen: false, current: { label: 'Specs', id: 'specs' }, hash: '#specs' });
    });

    /**
     * Test Description: The logo closes the menu.
     */
    test('Closes the menu when the logo is clicked', TEST_TAG_REGRESSION, async ({ navbar }) => {
        await navbar.configureMenu({ isOpen: true });
        await navbar.configureNavigation({ isViaLogo: true });
        await navbar.checkNavbar({ isMenuOpen: false, current: null, hash: '#home' });
    });

    /**
     * Test Description: The button opens and closes the menu.
     */
    test('Opens and closes the menu with its button', TEST_TAG_REGRESSION, async ({ navbar }) => {
        const presses = [
            { isOpen: true, via: 'mouse' },
            { isOpen: false, via: 'mouse' },
            { isOpen: true, via: 'Enter' },
            { isOpen: false, via: 'Space' },
        ] as const;
        for (const menu of presses) {
            await navbar.configureMenu(menu);
            await navbar.checkNavbar({ isMenuOpen: menu.isOpen });
        }
    });
});

test.describe('Navigation: after a link was followed', () => {
    for (const { screen, viewport } of [
        { screen: 'phone', viewport: { width: 375, height: 812 } },
        { screen: 'tall window', viewport: { width: 1080, height: 1800 } },
    ]) {
        test.describe(screen, () => {
            test.use({ viewport });

            /**
             * Test Description: Scrolling up moves the mark.
             */
            test(`Marks the section on screen after scrolling on, ${screen}`, TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
                await landingPage.open();
                await navbar.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
                await navbar.checkNavbar({ current: { label: 'Specs', id: 'specs' } });
                await landingPage.configureScroll({ to: 'section', id: 'models', offset: 100 });
                await navbar.checkNavbar({ current: { label: 'Models', id: 'models' } });
            });
        });
    }
});

test.describe('Navigation: small screen held sideways', () => {
    test.use({ viewport: { width: 812, height: 375 } });

    /**
     * Test Description: A short screen reaches every link.
     */
    test('Keeps the open menu on screen', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.open();
        await navbar.configureMenu({ isOpen: true });
        await navbar.checkNavbar({ isMenuFitting: true });
        await navbar.configureNavigation({ section: 'Buy' });
        await navbar.checkNavbar({ current: { label: 'Buy', id: 'pricing' }, hash: '#pricing' });
    });
});

test.describe('Navigation: tall window', () => {
    test.use({ viewport: { width: 1080, height: 1800 } });

    /**
     * Test Description: Bottom sections stay marked.
     */
    test('Marks each clicked link even at the bottom of the page', TEST_TAG_REGRESSION, async ({ landingPage, navbar, browserName }) => {
        test.slow(browserName === 'webkit', 'WebKit smooth-scrolls nine sections sequentially');
        await landingPage.open();
        for (const { label, id } of sections) {
            await navbar.configureNavigation({ section: label });
            await navbar.checkNavbar({ current: { label, id }, hash: `#${id}` });
        }
        await navbar.configureNavigation({ section: 'Features' });
        await navbar.checkNavbar({ current: { label: 'Features', id: 'features' }, hash: '#features' });
    });
});
