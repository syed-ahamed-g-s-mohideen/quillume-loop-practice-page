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
     * Verifies that the whole bar, open menu included, is on screen with no link scrolled out of sight.
     */
    async verifyMenuFits() {
        const overshoot = () => this.selectors.bar.evaluate((bar) => bar.getBoundingClientRect().bottom - window.innerHeight);
        await expect.poll(overshoot).toBeLessThanOrEqual(0);
        await expect.poll(() => this.selectors.list.evaluate((list) => list.scrollHeight - list.clientHeight)).toBeLessThanOrEqual(0);
    }

    /**
     * Follows the logo link back to the top.
     */
    async clickLogo() {
        await this.selectors.logo.click();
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
    /**
     * Presses the theme switch.
     */
    async switchTheme() {
        await this.selectors.themeToggle.click();
    }

    /**
     * Presses the theme switch from the keyboard.
     */
    async switchThemeByKeyboard() {
        await this.selectors.themeToggle.press('Enter');
    }

    /**
     * Verifies which theme the page wears and that the switch says so.
     * @param theme - Expected theme.
     */
    async verifyTheme(theme: 'dark' | 'light') {
        await expect(this.selectors.html).toHaveAttribute('data-theme', theme);
        await expect(this.selectors.themeToggle).toHaveAttribute('aria-pressed', String(theme === 'light'));
        await expect(this.selectors.body).toHaveCSS('background-color', theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(11, 13, 18)');
    }
}
