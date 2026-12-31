import landingPage from '@pages/landingPage/landingPage';
import storePage from '@pages/storePage/storePage';
import models from '@testData/models.json';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Theme', () => {
    /**
     * Test Description: The switch goes light and back.
     */
    it('Swaps between dark and light', TEST_TAG_SMOKE, () => {
        landingPage.open({ motion: 'reduce' });
        landingPage.checkNavbar({ theme: 'dark', storedTheme: null });
        landingPage.configureTheme({ theme: 'light' });
        landingPage.checkNavbar({ theme: 'light', storedTheme: 'light' });
        landingPage.configureTheme({ theme: 'dark' });
        landingPage.checkNavbar({ theme: 'dark', storedTheme: 'dark' });
    });

    /**
     * Test Description: A light theme is remembered.
     */
    it('Remembers the choice', TEST_TAG_REGRESSION, () => {
        landingPage.open({ motion: 'reduce' });
        landingPage.configureTheme({ theme: 'light', via: 'Enter' });
        landingPage.open({ motion: 'reduce' });
        landingPage.checkNavbar({ theme: 'light', storedTheme: 'light' });
    });

    /**
     * Test Description: A dark theme is remembered.
     */
    it('Remembers the dark theme after the light one', TEST_TAG_REGRESSION, () => {
        landingPage.open({ motion: 'reduce' });
        landingPage.configureTheme({ theme: 'light', via: 'Space' });
        landingPage.configureTheme({ theme: 'dark', via: 'Space' });
        landingPage.open({ motion: 'reduce' });
        landingPage.checkNavbar({ theme: 'dark', storedTheme: 'dark' });
    });

    /**
     * Test Description: The switch works without storage.
     */
    it('Switches even when the choice cannot be saved', TEST_TAG_REGRESSION, () => {
        landingPage.open({ motion: 'reduce', isStorageBlocked: true });
        landingPage.configureTheme({ theme: 'light' });
        landingPage.checkNavbar({ theme: 'light', storedTheme: null });
        landingPage.configureTheme({ theme: 'dark' });
        landingPage.checkNavbar({ theme: 'dark', storedTheme: null });
    });

    /**
     * Test Description: Controls work without Bootstrap.
     */
    it('Keeps controls working without Bootstrap', TEST_TAG_REGRESSION, () => {
        const pro = models[2];

        landingPage.open({ isBootstrapBlocked: true });
        landingPage.configureTheme({ theme: 'light' });
        landingPage.configureMotion({ isPaused: true });
        landingPage.configureMotion({ isPaused: false });
        storePage.configurePhone({ model: pro.id });
        storePage.checkSelection({ model: pro });
        storePage.checkBuyPanel({ model: pro });
    });
});
