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
    landingPage: async ({ page }, use) => {
        await use(new LandingPage(page));
    },
    storePage: async ({ page }, use) => {
        await use(new StorePage(page));
    },
    navbar: async ({ page }, use) => {
        await use(new Navbar(page));
    },
    slider: async ({ page }, use) => {
        await use(new Slider(page));
    },
});

export { expect } from '@playwright/test';
