import { expect, type Page } from '@playwright/test';
import selectors from './selectors';

/**
 * The top bar with a link to each section.
 */
export class Navbar {
    private readonly selectors: ReturnType<typeof selectors>;

    /**
     * @param page - The page under test.
     */
    constructor(page: Page) {
        this.selectors = selectors(page);
    }

    /**
     * Opens the menu of a small screen.
     */
    async openMenu() {
        await this.selectors.toggler.click();
        await expect(this.selectors.menu).toHaveClass(/\bshow\b/);
    }

    /**
     * Verifies that the whole bar, open menu included, is on screen. The bar is fixed, so anything below is out of reach.
     */
    async verifyMenuFits() {
        const overshoot = () => this.selectors.bar.evaluate((bar) => bar.getBoundingClientRect().bottom - window.innerHeight);
        await expect.poll(overshoot).toBeLessThanOrEqual(0);
    }

    /**
     * Follows a link to a section, opening the menu first where there is one.
     * @param label - Link text.
     */
    async goToSection(label: string) {
        if ((await this.selectors.toggler.isVisible()) && !(await this.selectors.menu.isVisible())) await this.openMenu();
        await this.selectors.link(label).click();
    }

    /**
     * Verifies that the section is on screen and only its link is marked as current.
     * @param label - Link text.
     * @param id - Id of the section.
     */
    async verifyCurrentSection(label: string, id: string) {
        await expect(this.selectors.section(id)).toBeInViewport();
        await expect(this.selectors.current).toHaveCount(1);
        await expect(this.selectors.current).toHaveText(label);
    }

    /**
     * Verifies that the menu is closed.
     */
    async verifyMenuClosed() {
        await expect(this.selectors.menu).toBeHidden();
    }
}
