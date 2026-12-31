import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

const SECTIONS = [
    { label: 'Features', id: 'features' },
    { label: "What's new", id: 'whats-new' },
    { label: 'Colours', id: 'colours' },
    { label: 'Models', id: 'models' },
    { label: 'Specs', id: 'specs' },
    { label: 'Compare', id: 'compare' },
    { label: 'Reviews', id: 'reviews' },
    { label: 'Buy', id: 'pricing' },
];

test.describe('Navigation', () => {
    for (const { label, id } of SECTIONS) {
        /**
         * Test Description: Follows the link and verifies that only it is marked as current.
         */
        test(`Marks "${label}" after following it`, TEST_TAG_SMOKE, async ({ landingPage, navbar }) => {
            await landingPage.open();
            await navbar.goToSection(label);
            await navbar.verifyCurrentSection(label, id);
        });
    }

    /**
     * Test Description: Verifies that the first Tab press reaches the skip link and shows it.
     */
    test('Offers a skip link to keyboard users', TEST_TAG_REGRESSION, async ({ landingPage, browserName }) => {
        test.skip(browserName === 'webkit', 'Safari moves focus to links only with a setting turned on');

        await landingPage.open();
        await landingPage.verifyTabReachesSkipLink();
    });
});

test.describe('Navigation: small screen', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    /**
     * Test Description: Opens the menu, follows a link and verifies that the menu closes.
     */
    test('Closes the menu after a link is chosen', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        // --- Step 1: The menu starts closed ---
        await landingPage.open();
        await navbar.verifyMenuClosed();

        // --- Step 2: Open it and follow a link ---
        await navbar.goToSection('Specs');
        await navbar.verifyMenuClosed();
    });

    /**
     * Test Description: Opens the menu, clicks the logo and verifies that the menu closes.
     */
    test('Closes the menu when the logo is clicked', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        // --- Step 1: The menu starts closed ---
        await landingPage.open();
        await navbar.verifyMenuClosed();

        // --- Step 2: Open it and click the logo ---
        await navbar.openMenu();
        await navbar.clickLogo();
        await navbar.verifyMenuClosed();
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
                await navbar.goToSection('Specs');
                await navbar.verifyCurrentSection('Specs', 'specs');
                await landingPage.dragToSection('models');
                await navbar.verifyCurrentSection('Models', 'models');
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
        await navbar.openMenu();
        await navbar.verifyMenuFits();
        await navbar.goToSection('Buy');
        await navbar.verifyCurrentSection('Buy', 'pricing');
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
        for (const { label, id } of SECTIONS) {
            await navbar.goToSection(label);
            await navbar.verifyCurrentSection(label, id);
        }
        await navbar.goToSection('Features');
        await navbar.verifyCurrentSection('Features', 'features');
    });
});
