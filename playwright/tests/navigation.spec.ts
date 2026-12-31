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
         * Test Description: Follows the link and verifies that only it is marked as current.
         */
        test(`Marks "${label}" after following it`, TEST_TAG_SMOKE, async ({ navbar }) => {
            await navbar.configureNavigation({ section: label });
            await navbar.checkNavbar({ current: { label, id }, hash: `#${id}` });
        });
    }

    /**
     * Test Description: Verifies that no link is marked before the visitor has gone anywhere.
     */
    test('Marks no link at the top of the page', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.checkLayout({ scrollY: 0 });
        await navbar.checkNavbar({ current: null, hash: '', theme: 'dark' });
    });

    /**
     * Test Description: Follows a link, returns with the logo and verifies that the page is at the top again.
     */
    test('Returns to the top from the logo', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await navbar.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
        await navbar.configureNavigation({ isViaLogo: true });
        await landingPage.checkLayout({ scrollY: 0 });
        await navbar.checkNavbar({ current: null, hash: '#home' });
    });

    /**
     * Test Description: Verifies that the first Tab press reaches the skip link, shows it and that Enter follows it.
     */
    test('Offers a skip link to keyboard users', TEST_TAG_REGRESSION, async ({ landingPage, browserName }) => {
        test.skip(browserName === 'webkit', 'Safari moves focus to links only with a setting turned on');

        await landingPage.checkSkipLink({ isFollowed: true });
    });
});

test.describe('Navigation: small screen', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    /**
     * Opens the page before each test and verifies that the menu starts closed.
     */
    test.beforeEach(async ({ landingPage, navbar }) => {
        await landingPage.open();
        await navbar.checkNavbar({ isMenuOpen: false });
    });

    /**
     * Test Description: Opens the menu, follows a link and verifies that the menu closes.
     */
    test('Closes the menu after a link is chosen', TEST_TAG_REGRESSION, async ({ navbar }) => {
        await navbar.configureMenu({ isOpen: true });
        await navbar.configureNavigation({ section: 'Specs' });
        await navbar.checkNavbar({ isMenuOpen: false, current: { label: 'Specs', id: 'specs' }, hash: '#specs' });
    });

    /**
     * Test Description: Opens the menu, clicks the logo and verifies that the menu closes.
     */
    test('Closes the menu when the logo is clicked', TEST_TAG_REGRESSION, async ({ navbar }) => {
        await navbar.configureMenu({ isOpen: true });
        await navbar.configureNavigation({ isViaLogo: true });
        await navbar.checkNavbar({ isMenuOpen: false, current: null, hash: '#home' });
    });

    /**
     * Test Description: Opens and closes the menu with its button, by mouse and by keyboard.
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
             * Test Description: Follows a link, scrolls up to another section without a mouse wheel and verifies that this one is marked.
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
     * Test Description: Opens the menu on a short screen and verifies that every link can be reached.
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
     * Test Description: Follows every link on a tall screen where the last sections share the bottom, and verifies each stays current.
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
