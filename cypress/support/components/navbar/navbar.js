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
     * Follows a link to a section.
     * @param {string} label - Link text.
     */
    goToSection(label) {
        cy.contains(selectors.link, label).click();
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
     * Verifies that the menu is closed.
     */
    verifyMenuClosed() {
        cy.get(selectors.menu).should('not.be.visible');
    }
}

export default new Navbar();
