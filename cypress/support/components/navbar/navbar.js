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
     * Opens or closes the menu of a small screen with its button, pressing it only when needed.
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
     * Switches to a theme with the switch in the bar, pressing it only when the other theme is on.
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
     * Follows a link of the bar, opening the menu first where the screen is small, and waits until the address points
     * where the link does.
     * @param {object} config - Which link. Give the section or the logo.
     * @param {string} [config.section] - Text of the link to a section.
     * @param {boolean} [config.isViaLogo] - Follow the logo back to the top instead.
     * @param {boolean} [config.isArrivalAwaited] - Also wait until the page has come to rest.
     * @throws {Error} When neither or both of section and logo are given.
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
     * Checks the bar: the marked link, the address, the menu and the theme.
     * @param {object} [expected] - What should be true. A key left out is not checked.
     * @param {{label: string, id: string}|null} [expected.current] - The only marked link and its section, which must
     * be on screen. Null when no link may be marked.
     * @param {string} [expected.hash] - Part of the address after the page, with its `#`, or empty.
     * @param {boolean} [expected.isMenuOpen] - Whether the menu of a small screen is open.
     * @param {boolean} [expected.isMenuFitting] - Whether the open menu is on screen with no link out of sight.
     * @param {'dark'|'light'} [expected.theme] - Theme of the page, its switch and its background.
     * @param {'dark'|'light'|null} [expected.storedTheme] - Saved choice, or null when nothing is saved.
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
     * Checks that one link, and only that one, is marked, or that none is.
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
     * Checks that the menu and its button agree on whether it is open.
     * @param {boolean} isOpen - Whether it should be.
     */
    #checkMenu(isOpen) {
        cy.get(selectors.menu).should('not.have.class', 'collapsing');
        cy.get(selectors.menu).should(isOpen ? 'have.class' : 'not.have.class', 'show');
        cy.get(selectors.menu).should(isOpen ? 'be.visible' : 'not.be.visible');
        cy.get(selectors.toggler).should('have.attr', 'aria-expanded', String(isOpen));
    }

    /**
     * Checks that the whole bar, open menu included, is on screen with no link scrolled out of sight.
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
     * Checks that the page, the switch and the background agree on the theme.
     * @param {'dark'|'light'} theme - Expected theme.
     */
    #checkTheme(theme) {
        cy.get(selectors.root).should('have.attr', 'data-theme', theme);
        cy.get(selectors.themeToggle).should('have.attr', 'aria-pressed', String(theme === 'light'));
        cy.get(selectors.body).should('have.css', 'background-color', BACKGROUNDS[theme]);
    }
}

export default new Navbar();
