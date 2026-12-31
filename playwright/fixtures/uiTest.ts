import { test as base } from '@playwright/test';
import { Navbar } from '@components/navbar/navbar';
import { Slider } from '@components/slider/slider';
import { LandingPage } from '@pages/landingPage/landingPage';
import { StorePage } from '@pages/storePage/storePage';

type Pages = {
    landingPage: LandingPage;
    storePage: StorePage;
    navbar: Navbar;
    slider: Slider;
};

export const test = base.extend<Pages>({
    /**
     * Gives a test the landing page.
     * @param fixtures - What Playwright already set up.
     * @param fixtures.page - The page under test.
     * @param use - Runs the test with the LandingPage.
     */
    landingPage: async ({ page }, use) => {
        await use(new LandingPage(page));
    },
    /**
     * Gives a test the store.
     * @param fixtures - What Playwright already set up.
     * @param fixtures.page - The page under test.
     * @param use - Runs the test with the StorePage.
     */
    storePage: async ({ page }, use) => {
        await use(new StorePage(page));
    },
    /**
     * Gives a test the top bar.
     * @param fixtures - What Playwright already set up.
     * @param fixtures.page - The page under test.
     * @param use - Runs the test with the Navbar.
     */
    navbar: async ({ page }, use) => {
        await use(new Navbar(page));
    },
    /**
     * Gives a test the review slider.
     * @param fixtures - What Playwright already set up.
     * @param fixtures.page - The page under test.
     * @param use - Runs the test with the Slider.
     */
    slider: async ({ page }, use) => {
        await use(new Slider(page));
    },
});

export { expect } from '@playwright/test';
