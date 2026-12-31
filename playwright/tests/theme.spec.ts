import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Theme', () => {
    /**
     * Test Description: Verifies that the page starts dark, turns light and turns dark again.
     */
    test('Swaps between dark and light', TEST_TAG_SMOKE, async ({ landingPage, navbar }) => {
        await landingPage.open({ motion: 'reduce' });
        await navbar.checkNavbar({ theme: 'dark', storedTheme: null });
        await navbar.configureTheme({ theme: 'light' });
        await navbar.checkNavbar({ theme: 'light', storedTheme: 'light' });
        await navbar.configureTheme({ theme: 'dark' });
        await navbar.checkNavbar({ theme: 'dark', storedTheme: 'dark' });
    });

    /**
     * Test Description: Chooses the light theme from the keyboard, reloads and verifies that it is remembered.
     */
    test('Remembers the choice', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.open({ motion: 'reduce' });
        await navbar.configureTheme({ theme: 'light', via: 'Enter' });
        await landingPage.open({ motion: 'reduce' });
        await navbar.checkNavbar({ theme: 'light', storedTheme: 'light' });
    });

    /**
     * Test Description: Goes light and back to dark with the space bar, reloads and verifies that dark is remembered.
     */
    test('Remembers the dark theme after the light one', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.open({ motion: 'reduce' });
        await navbar.configureTheme({ theme: 'light', via: 'Space' });
        await navbar.configureTheme({ theme: 'dark', via: 'Space' });
        await landingPage.open({ motion: 'reduce' });
        await navbar.checkNavbar({ theme: 'dark', storedTheme: 'dark' });
    });

    /**
     * Test Description: Blocks storage and verifies that the switch still works.
     */
    test('Switches even when the choice cannot be saved', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.open({ motion: 'reduce', isStorageBlocked: true });
        await navbar.configureTheme({ theme: 'light' });
        await navbar.checkNavbar({ theme: 'light', storedTheme: null });
        await navbar.configureTheme({ theme: 'dark' });
        await navbar.checkNavbar({ theme: 'dark', storedTheme: null });
    });
});
