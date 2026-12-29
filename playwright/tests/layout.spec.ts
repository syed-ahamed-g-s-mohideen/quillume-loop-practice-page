import { test } from '@fixtures/uiTest';
import models from '@testData/models.json' with { type: 'json' };
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

const WIDTHS = [320, 768, 992, 1280];

test.describe('Layout', () => {
    /**
     * Test Description: Verifies that the page loads without script errors or failed requests.
     */
    test('Loads cleanly', TEST_TAG_SMOKE, async ({ landingPage }) => {
        await landingPage.verifyLoadsCleanly();
    });

    /**
     * Test Description: Verifies that controls still work when Bootstrap's script does not load.
     */
    test('Keeps controls working without Bootstrap', TEST_TAG_REGRESSION, async ({ landingPage, navbar, storePage }) => {
        await landingPage.blockBootstrap();
        await landingPage.open();
        await navbar.switchTheme();
        await navbar.verifyTheme('light');
        await storePage.chooseInPanel('pro');
        await storePage.verifyChosen(models[2]);
    });

    for (const width of WIDTHS) {
        /**
         * Test Description: Verifies that the page cannot be scrolled sideways at this width.
         */
        test(`Fits a ${width}px screen`, TEST_TAG_REGRESSION, async ({ landingPage }) => {
            await landingPage.setWidth(width);
            await landingPage.open();
            await landingPage.verifyNoSidewaysScroll();
        });
    }
});
