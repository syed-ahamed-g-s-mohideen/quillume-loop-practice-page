import { press, requireOneOf } from '@utils/actions';
import { isInViewport } from '@utils/dom';

import selectors from './selectors';

const THEMES = ['dark', 'light'];
const BACKGROUNDS = { dark: 'rgb(11, 13, 18)', light: 'rgb(255, 255, 255)' };

/**
 * The top bar with a link to each section.
 */
class Navbar {
    /**
     * Opens or closes the small screen menu, if needed.
     * @param {object} [config] - What the menu should be.
     * @param {boolean} [config.isOpen] - Left out changes nothing.
     * @param {'mouse'|'Enter'|'Space'} [config.via] - How the button is pressed.
     * @example
     * navbar.configureMenu({ isOpen: true, via: 'Enter' });
     */
    configureMenu({ isOpen, via = 'mouse' } = {}) {
        if (isOpen === undefined) return;
        // A menu still sliding ignores its button
        cy.get(selectors.menu).should('not.have.class', 'collapsing').then(($menu) => {
            if ($menu.hasClass('show') !== isOpen) press(selectors.toggler, via);
        });
        this.checkNavbar({ isMenuOpen: isOpen });
    }

    /**
     * Switches theme, if needed.
     * @param {object} [config] - What the page should wear.
     * @param {'dark'|'light'} [config.theme] - Left out changes nothing.
     * @param {'mouse'|'Enter'|'Space'} [config.via] - How the switch is pressed.
     * @throws {Error} When the theme is unknown.
     */
    configureTheme({ theme, via = 'mouse' } = {}) {
        requireOneOf('theme', theme, THEMES);
        if (theme === undefined) return;
        cy.get(selectors.root).then(($root) => {
            if ($root.attr('data-theme') !== theme) press(selectors.themeToggle, via);
        });
        this.checkNavbar({ theme });
    }

    /**
     * Follows a navbar link and waits for the address.
     * @param {object} config - Section or logo.
     * @param {string} [config.section] - Text of the link to a section.
     * @param {boolean} [config.isViaLogo] - Use the logo.
     * @param {boolean} [config.isArrivalAwaited] - Wait for scrolling to end.
     * @throws {Error} Unless exactly one of section and logo is given.
     * @example
     * navbar.configureNavigation({ section: 'Specs', isArrivalAwaited: true });
     */
    configureNavigation({ section, isViaLogo = false, isArrivalAwaited = false }) {
        if ((section === undefined) === !isViaLogo) throw new Error('Give a section or the logo.');
        if (!isViaLogo) {
            cy.get(selectors.toggler).then(($toggler) => {
                if ($toggler.is(':visible')) this.configureMenu({ isOpen: true });
            });
        }
        if (isArrivalAwaited) cy.window().then((win) => win.addEventListener('scrollend', cy.stub().as('scrollEnd')));
        (isViaLogo ? cy.get(selectors.logo) : cy.contains(selectors.link, section)).as('navLink');
        cy.get('@navLink').invoke('attr', 'href').then((href) => {
            cy.get('@navLink').click();
            cy.location('hash').should('eq', href);
        });
        if (isArrivalAwaited) cy.get('@scrollEnd').should('have.been.called');
    }

    /**
     * Checks links, address, menu and theme.
     * @param {object} [expected] - Expected state.
     * @param {{label: string, id: string}|null} [expected.current] - Marked link, or null for none.
     * @param {string} [expected.hash] - Hash with `#`, or empty.
     * @param {boolean} [expected.isMenuOpen] - Menu is open.
     * @param {boolean} [expected.isMenuFitting] - Open menu fits the screen.
     * @param {'dark'|'light'} [expected.theme] - Page theme.
     * @param {'dark'|'light'|null} [expected.storedTheme] - Saved theme, or null.
     * @example
     * navbar.checkNavbar({ current: { label: 'Specs', id: 'specs' }, hash: '#specs' });
     */
    checkNavbar({ current, hash, isMenuOpen, isMenuFitting, theme, storedTheme } = {}) {
        if (current !== undefined) this.#checkCurrentLink(current);
        if (hash !== undefined) cy.location('hash').should('eq', hash);
        if (isMenuOpen !== undefined) this.#checkMenu(isMenuOpen);
        if (isMenuFitting) this.#checkMenuFits();
        if (theme !== undefined) this.#checkTheme(theme);
        if (storedTheme !== undefined) {
            cy.window().its('localStorage').invoke('getItem', 'theme').should('eq', storedTheme);
        }
    }

    /**
     * Checks that at most the given link is marked.
     * @param {{label: string, id: string}|null} current - The marked link and its section.
     */
    #checkCurrentLink(current) {
        if (current === null) {
            cy.get(selectors.current).should('not.exist');
            cy.get(selectors.active).should('not.exist');
            return;
        }
        cy.contains(selectors.link, current.label)
            .should('have.attr', 'aria-current', 'true')
            .and('have.class', 'active')
            .and('have.attr', 'href', `#${current.id}`);
        cy.get(selectors.current).should('have.length', 1);
        cy.get(selectors.active).should('have.length', 1);
        cy.get(selectors.section(current.id)).should(($section) => {
            expect(isInViewport($section[0]), `section ${current.id} on screen`).to.equal(true);
        });
    }

    /**
     * Checks the menu is open or closed.
     * @param {boolean} isOpen - Whether it should be.
     */
    #checkMenu(isOpen) {
        cy.get(selectors.menu).should('not.have.class', 'collapsing');
        cy.get(selectors.menu).should(isOpen ? 'have.class' : 'not.have.class', 'show');
        cy.get(selectors.menu).should(isOpen ? 'be.visible' : 'not.be.visible');
        cy.get(selectors.toggler).should('have.attr', 'aria-expanded', String(isOpen));
    }

    /**
     * Checks the whole bar is on screen.
     */
    #checkMenuFits() {
        cy.get(selectors.bar).should(($bar) => {
            const { innerHeight } = $bar[0].ownerDocument.defaultView;
            expect($bar[0].getBoundingClientRect().bottom).to.be.at.most(innerHeight);
        });
        cy.get(selectors.list).should(($list) => {
            expect($list[0].scrollHeight).to.be.at.most($list[0].clientHeight);
        });
    }

    /**
     * Checks the theme everywhere.
     * @param {'dark'|'light'} theme - Expected theme.
     */
    #checkTheme(theme) {
        cy.get(selectors.root).should('have.attr', 'data-theme', theme);
        cy.get(selectors.themeToggle).should('have.attr', 'aria-pressed', String(theme === 'light'));
        cy.get(selectors.body).should('have.css', 'background-color', BACKGROUNDS[theme]);
    }
}

export default new Navbar();
