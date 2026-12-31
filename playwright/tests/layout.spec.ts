import { test } from '@fixtures/uiTest';
import models from '@testData/models.json' with { type: 'json' };
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

const WIDTHS = [320, 768, 992, 1280];

test.describe('Layout', () => {
    /**
     * Test Description: The page loads without errors.
     */
    test('Loads cleanly', TEST_TAG_SMOKE, async ({ landingPage }) => {
        await landingPage.checkCleanLoad();
    });

    /**
     * Test Description: Controls work without Bootstrap.
     */
    test('Keeps controls working without Bootstrap', TEST_TAG_REGRESSION, async ({ landingPage, navbar, storePage }) => {
        const pro = models[2];

        await landingPage.open({ isBootstrapBlocked: true });
        await navbar.configureTheme({ theme: 'light' });
        await navbar.checkNavbar({ theme: 'light' });
        await landingPage.configureMotion({ isPaused: true });
        await landingPage.configureMotion({ isPaused: false });
        await storePage.configurePhone({ model: pro.id });
        await storePage.checkSelection({ model: pro });
        await storePage.checkBuyPanel({ model: pro });
    });

    for (const width of WIDTHS) {
        /**
         * Test Description: The page never scrolls sideways.
         */
        test(`Fits a ${width}px screen`, TEST_TAG_REGRESSION, async ({ landingPage }) => {
            await landingPage.open({ viewport: { width, height: 800 } });
            await landingPage.checkLayout({ hasSidewaysScroll: false });
        });
    }
});

test.describe('Layout: height-only resize', () => {
    test.use({ viewport: { width: 375, height: 553 } });

    /**
     * Test Description: Only a width change recomputes pinning.
     */
    test('Keeps the layout steady when the height crosses 560px', TEST_TAG_REGRESSION, async ({ landingPage }) => {
        await landingPage.open();
        await landingPage.checkEffects({ pinnedCount: 0 });
        await landingPage.configureScroll({ to: 'heading' });

        await landingPage.configureViewport({ height: 630, isScrollHeightKept: true });
        await landingPage.checkEffects({ pinnedCount: 0 });
        await landingPage.checkLayout({ isHeadingInViewport: true });

        await landingPage.configureViewport({ width: 812 });
        await landingPage.checkEffects({ pinnedCount: 2 });
    });
});
