import landingPage from '@pages/landingPage/landingPage';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Theme', () => {
    /**
     * Opens the page before each test.
     */
    beforeEach('Open the page', () => {
        landingPage.openWithReducedMotion();
    });

    /**
     * Test Description: Verifies that the page starts dark, turns light and turns dark again.
     */
    it('Swaps between dark and light', TEST_TAG_SMOKE, () => {
        landingPage.verifyTheme('dark');
        landingPage.switchTheme();
        landingPage.verifyTheme('light');
        landingPage.switchTheme();
        landingPage.verifyTheme('dark');
    });

    /**
     * Test Description: Chooses the light theme from the keyboard, reloads and verifies that it is remembered.
     */
    it('Remembers the choice', TEST_TAG_REGRESSION, () => {
        landingPage.switchThemeByKeyboard();
        landingPage.verifyTheme('light');
        landingPage.openWithReducedMotion();
        landingPage.verifyTheme('light');
    });

    /**
     * Test Description: Blocks storage and verifies that the switch still works.
     */
    it('Switches even when the choice cannot be saved', TEST_TAG_REGRESSION, () => {
        landingPage.blockStorage();
        landingPage.switchTheme();
        landingPage.verifyTheme('light');
    });

    /**
     * Test Description: Blocks Bootstrap's script and verifies that theme and motion controls still work.
     */
    it('Keeps controls working without Bootstrap', TEST_TAG_REGRESSION, () => {
        landingPage.blockBootstrap();
        landingPage.open();
        landingPage.switchTheme();
        landingPage.verifyTheme('light');
        landingPage.pauseMotion();
        landingPage.resumeMotion();
    });
});
