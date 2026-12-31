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
     * Opens or closes the menu of a small screen with its button, pressing it only when needed.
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
     * Switches to a theme with the switch in the bar, pressing it only when the other theme is on.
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
     * Follows a link of the bar, opening the menu first where the screen is small, and waits until the address points
     * where the link does.
     * @param config - Which link. Give the section or the logo.
     * @param config.section - Text of the link to a section.
     * @param config.isViaLogo - Follow the logo back to the top instead.
     * @param config.isArrivalAwaited - Also wait until the page has come to rest.
     * @throws {Error} When neither or both of section and logo are given.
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
     * Checks the bar: the marked link, the address, the menu and the theme.
     * @param expected - What should be true. A key left out is not checked.
     * @param expected.current - The only marked link and its section, which must be on screen. Null when no link may be
     * marked.
     * @param expected.hash - Part of the address after the page, with its `#`, or empty.
     * @param expected.isMenuOpen - Whether the menu of a small screen is open.
     * @param expected.isMenuFitting - Whether the open menu is on screen with no link out of sight.
     * @param expected.theme - Theme of the page, its switch and its background.
     * @param expected.storedTheme - Saved choice, or null when nothing is saved.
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
     * Checks that one link, and only that one, is marked, or that none is.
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
     * Checks that the menu and its button agree on whether it is open.
     * @param isOpen - Whether it should be.
     */
    async #checkMenu(isOpen: boolean) {
        await expect(this.selectors.menu).not.toHaveClass(/\bcollapsing\b/);
        await expect(this.selectors.menu).toHaveClass(isOpen ? /\bshow\b/ : /^(?!.*\bshow\b)/);
        await expect(this.selectors.menu).toBeVisible({ visible: isOpen });
        await expect(this.selectors.toggler).toHaveAttribute('aria-expanded', String(isOpen));
    }

    /**
     * Checks that the whole bar, open menu included, is on screen with no link scrolled out of sight.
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
     * Checks that the page, the switch and the background agree on the theme.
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
