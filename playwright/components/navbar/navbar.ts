import { expect, type Page } from '@playwright/test';
import { press, type PressWith, requireOneOf } from '@utils/actions';
import selectors from './selectors';

const THEMES = ['dark', 'light'] as const;
const BACKGROUNDS = { dark: 'rgb(11, 13, 18)', light: 'rgb(255, 255, 255)' };

/**
 * One of the two themes.
 */
export type Theme = (typeof THEMES)[number];

/**
 * What the bar should show.
 */
export type NavbarExpected = {
    current?: { label: string; id: string } | null;
    hash?: string;
    isMenuOpen?: boolean;
    isMenuFitting?: boolean;
    theme?: Theme;
    storedTheme?: Theme | null;
};

/**
 * Which link of the bar to follow.
 */
export type NavigationConfig = { section?: string; isViaLogo?: boolean; isArrivalAwaited?: boolean };

/**
 * The top bar with a link to each section.
 */
export class Navbar {
    private readonly selectors: ReturnType<typeof selectors>;

    /**
     * Keeps the page and finds the parts of the bar.
     * @param page - The page under test.
     */
    constructor(private readonly page: Page) {
        this.selectors = selectors(page);
    }

    /**
     * Opens or closes the small screen menu, if needed.
     * @param config - What the menu should be.
     * @param config.isOpen - Left out changes nothing.
     * @param config.via - How the button is pressed.
     * @example
     * await navbar.configureMenu({ isOpen: true, via: 'Enter' });
     */
    async configureMenu({ isOpen, via = 'mouse' }: { isOpen?: boolean; via?: PressWith } = {}) {
        if (isOpen === undefined) return;
        // A menu still sliding ignores its button
        await expect(this.selectors.menu).not.toHaveClass(/\bcollapsing\b/);
        const now = await this.selectors.menu.evaluate((menu) => menu.classList.contains('show'));
        if (now !== isOpen) await press(this.selectors.toggler, via);
        await this.checkNavbar({ isMenuOpen: isOpen });
    }

    /**
     * Switches theme, if needed.
     * @param config - What the page should wear.
     * @param config.theme - Left out changes nothing.
     * @param config.via - How the switch is pressed.
     * @throws {Error} When the theme is unknown.
     */
    async configureTheme({ theme, via = 'mouse' }: { theme?: Theme; via?: PressWith } = {}) {
        requireOneOf('theme', theme, THEMES);
        if (theme === undefined) return;
        const now = await this.selectors.html.getAttribute('data-theme');
        if (now !== theme) await press(this.selectors.themeToggle, via);
        await this.checkNavbar({ theme });
    }

    /**
     * Follows a navbar link and waits for the address.
     * @param config - Section or logo.
     * @param config.section - Text of the link to a section.
     * @param config.isViaLogo - Use the logo.
     * @param config.isArrivalAwaited - Wait for scrolling to end.
     * @throws {Error} Unless exactly one of section and logo is given.
     * @example
     * await navbar.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
     */
    async configureNavigation({ section, isViaLogo = false, isArrivalAwaited = false }: NavigationConfig) {
        if ((section === undefined) === !isViaLogo) throw new Error('Give a section or the logo.');
        if (!isViaLogo && (await this.selectors.toggler.isVisible())) await this.configureMenu({ isOpen: true });
        const link = isViaLogo ? this.selectors.logo : this.selectors.link(section ?? '');
        const href = (await link.getAttribute('href')) ?? '';
        await link.click();
        await expect.poll(() => new URL(this.page.url()).hash).toBe(href);
        if (isArrivalAwaited) await this.#waitForRest();
    }

    /**
     * Checks links, address, menu and theme.
     * @param expected - Expected state.
     * @param expected.current - Marked link, or null for none.
     * @param expected.hash - Hash with `#`, or empty.
     * @param expected.isMenuOpen - Menu is open.
     * @param expected.isMenuFitting - Open menu fits the screen.
     * @param expected.theme - Page theme.
     * @param expected.storedTheme - Saved theme, or null.
     * @example
     * await navbar.checkNavbar({ current: { label: 'Specs', id: 'specs' }, hash: '#specs' });
     */
    async checkNavbar({ current, hash, isMenuOpen, isMenuFitting, theme, storedTheme }: NavbarExpected = {}) {
        if (current !== undefined) await this.#checkCurrentLink(current);
        if (hash !== undefined) await expect.poll(() => new URL(this.page.url()).hash).toBe(hash);
        if (isMenuOpen !== undefined) await this.#checkMenu(isMenuOpen);
        if (isMenuFitting) await this.#checkMenuFits();
        if (theme !== undefined) await this.#checkTheme(theme);
        if (storedTheme !== undefined) {
            await expect.poll(() => this.page.evaluate(() => localStorage.getItem('theme'))).toBe(storedTheme);
        }
    }

    /**
     * Checks that at most the given link is marked.
     * @param current - The marked link and its section.
     */
    async #checkCurrentLink(current: { label: string; id: string } | null) {
        if (current === null) {
            await expect(this.selectors.current).toHaveCount(0);
            await expect(this.selectors.active).toHaveCount(0);
            return;
        }
        const link = this.selectors.link(current.label);
        await expect(link).toHaveAttribute('aria-current', 'true');
        await expect(link).toHaveClass(/\bactive\b/);
        await expect(link).toHaveAttribute('href', `#${current.id}`);
        await expect(this.selectors.current).toHaveCount(1);
        await expect(this.selectors.active).toHaveCount(1);
        await expect(this.selectors.section(current.id)).toBeInViewport();
    }

    /**
     * Checks the menu is open or closed.
     * @param isOpen - Whether it should be.
     */
    async #checkMenu(isOpen: boolean) {
        await expect(this.selectors.menu).not.toHaveClass(/\bcollapsing\b/);
        await expect(this.selectors.menu).toHaveClass(isOpen ? /\bshow\b/ : /^(?!.*\bshow\b)/);
        await expect(this.selectors.menu).toBeVisible({ visible: isOpen });
        await expect(this.selectors.toggler).toHaveAttribute('aria-expanded', String(isOpen));
    }

    /**
     * Checks the whole bar is on screen.
     */
    async #checkMenuFits() {
        const { bar, list } = this.selectors;
        /**
         * Measures how far the bar reaches below the window.
         * @returns Pixels, zero or less when it fits.
         */
        const overshoot = () => bar.evaluate((element) => element.getBoundingClientRect().bottom - window.innerHeight);
        await expect.poll(overshoot).toBeLessThanOrEqual(0);
        /**
         * Measures how much of the list is scrolled out of sight.
         * @returns Pixels.
         */
        const hidden = () => list.evaluate((element) => element.scrollHeight - element.clientHeight);
        await expect.poll(hidden).toBeLessThanOrEqual(0);
    }

    /**
     * Checks the theme everywhere.
     * @param theme - Expected theme.
     */
    async #checkTheme(theme: Theme) {
        await expect(this.selectors.html).toHaveAttribute('data-theme', theme);
        await expect(this.selectors.themeToggle).toHaveAttribute('aria-pressed', String(theme === 'light'));
        await expect(this.selectors.body).toHaveCSS('background-color', BACKGROUNDS[theme]);
    }

    /**
     * Waits until smooth scrolling has ended.
     */
    async #waitForRest() {
        let last = -1;
        /**
         * Compares the scroll position with the one of the look before.
         * @returns Whether it has stopped changing.
         */
        const isStill = async () => {
            const before = last;
            last = await this.page.evaluate(() => window.scrollY);
            return last === before;
        };
        await expect.poll(isStill, { intervals: [300] }).toBe(true);
    }
}
