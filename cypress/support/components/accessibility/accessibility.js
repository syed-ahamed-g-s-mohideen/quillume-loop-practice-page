/**
 * Accessibility checks shared by every page.
 */
class Accessibility {
    /**
     * Verifies that the page breaks no rule of the given impact. Every breach is written to the Cypress log.
     * @param {object} [options] - How strict the check is.
     * @param {string[]} [options.impacts] - Impacts that fail the test.
     */
    verifyAccessibility({ impacts = ['critical', 'serious'] } = {}) {
        cy.injectAxe();
        cy.checkA11y(null, { includedImpacts: impacts }, (violations) => {
            cy.task('log', violations.map(({ id, impact, nodes }) => `${impact} ${id}: ${nodes.map((node) => node.target).join(' ; ')}`).join('\n'));
        });
    }
}

export default new Accessibility();
