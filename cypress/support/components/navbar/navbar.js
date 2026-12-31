import selectors from './selectors';

/**
 * The top bar with a link to each section.
 */
class Navbar {
    /**
     * Opens the menu of a small screen.
     */
    openMenu() {
        cy.get(selectors.toggler).click();
        cy.get(selectors.menu).should('have.class', 'show');
    }

    /**
     * Follows the logo link back to the top.
     */
    clickLogo() {
        cy.get(selectors.logo).click();
    }

    /**
     * Follows a link to a section.
     * @param {string} label - Link text.
     */
    goToSection(label) {
        cy.contains(selectors.link, label).click();
    }

    /**
     * Follows a link to a section and waits until the page has come to rest there.
     * @param {string} label - Link text.
     */
    goToSectionAndArrive(label) {
        cy.window().then((win) => win.addEventListener('scrollend', cy.stub().as('scrollEnd')));
        this.goToSection(label);
        cy.get('@scrollEnd').should('have.been.called');
    }

    /**
     * Verifies that no link is marked, as at the top of the page.
     */
    verifyNoCurrentSection() {
        cy.get(selectors.current).should('not.exist');
    }

    /**
     * Verifies that one link, and only that one, is marked as current.
     * @param {string} label - Link text.
     * @param {string} id - Id of the section it leads to.
     */
    verifyCurrentSection(label, id) {
        cy.location('hash').should('eq', `#${id}`);
        cy.contains(selectors.link, label).should('have.attr', 'aria-current', 'true');
        cy.get(selectors.current).should('have.length', 1);
    }

    /**
     * Verifies that the whole bar, open menu included, is on screen with no link scrolled out of sight.
     */
    verifyMenuFits() {
        cy.get(selectors.bar).should(($bar) => {
            expect($bar[0].getBoundingClientRect().bottom).to.be.at.most($bar[0].ownerDocument.defaultView.innerHeight);
        });
        cy.get(selectors.list).should(($list) => {
            expect($list[0].scrollHeight).to.be.at.most($list[0].clientHeight);
        });
    }

    /**
     * Verifies that the menu is closed.
     */
    verifyMenuClosed() {
        cy.get(selectors.menu).should('not.be.visible');
    }
    /**
     * Presses the theme switch.
     */
    switchTheme() {
        cy.get(selectors.themeToggle).click();
    }

    /**
     * Presses the theme switch from the keyboard.
     */
    switchThemeByKeyboard() {
        cy.get(selectors.themeToggle).focus();
        cy.get(selectors.themeToggle).type('{enter}');
    }

    /**
     * Verifies which theme the page wears and that the switch says so.
     * @param {'dark'|'light'} theme - Expected theme.
     */
    verifyTheme(theme) {
        cy.get('html').should('have.attr', 'data-theme', theme);
        cy.get(selectors.themeToggle).should('have.attr', 'aria-pressed', String(theme === 'light'));
        cy.get('body').should('have.css', 'background-color', theme === 'light' ? 'rgb(255, 255, 255)' : 'rgb(11, 13, 18)');
    }
}

export default new Navbar();
