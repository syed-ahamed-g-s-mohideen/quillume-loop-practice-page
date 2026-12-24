import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Theme', () => {
    /**
     * Test Description: Verifies that the page starts dark, turns light and turns dark again.
     */
    test('Swaps between dark and light', TEST_TAG_SMOKE, async ({ landingPage, navbar }) => {
        await landingPage.openWithReducedMotion();
        await navbar.verifyTheme('dark');
        await navbar.switchTheme();
        await navbar.verifyTheme('light');
        await navbar.switchTheme();
        await navbar.verifyTheme('dark');
    });

    /**
     * Test Description: Chooses the light theme from the keyboard, reloads and verifies that it is remembered.
     */
    test('Remembers the choice', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.openWithReducedMotion();
        await navbar.switchThemeByKeyboard();
        await navbar.verifyTheme('light');
        await landingPage.open();
        await navbar.verifyTheme('light');
    });

    /**
     * Test Description: Blocks storage and verifies that the switch still works.
     */
    test('Switches even when the choice cannot be saved', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.blockStorage();
        await landingPage.openWithReducedMotion();
        await navbar.switchTheme();
        await navbar.verifyTheme('light');
    });
});
