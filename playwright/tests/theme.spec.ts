import { test } from '@fixtures/uiTest';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

test.describe('Theme', () => {
    /**
     * Test Description: The switch goes light and back.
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
     * Test Description: A light theme is remembered.
     */
    test('Remembers the choice', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.open({ motion: 'reduce' });
        await navbar.configureTheme({ theme: 'light', via: 'Enter' });
        await landingPage.open({ motion: 'reduce' });
        await navbar.checkNavbar({ theme: 'light', storedTheme: 'light' });
    });

    /**
     * Test Description: A dark theme is remembered.
     */
    test('Remembers the dark theme after the light one', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.open({ motion: 'reduce' });
        await navbar.configureTheme({ theme: 'light', via: 'Space' });
        await navbar.configureTheme({ theme: 'dark', via: 'Space' });
        await landingPage.open({ motion: 'reduce' });
        await navbar.checkNavbar({ theme: 'dark', storedTheme: 'dark' });
    });

    /**
     * Test Description: The switch works without storage.
     */
    test('Switches even when the choice cannot be saved', TEST_TAG_REGRESSION, async ({ landingPage, navbar }) => {
        await landingPage.open({ motion: 'reduce', isStorageBlocked: true });
        await navbar.configureTheme({ theme: 'light' });
        await navbar.checkNavbar({ theme: 'light', storedTheme: null });
        await navbar.configureTheme({ theme: 'dark' });
        await navbar.checkNavbar({ theme: 'dark', storedTheme: null });
    });
});
