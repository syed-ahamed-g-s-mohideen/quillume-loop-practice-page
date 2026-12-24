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
    /**
     * Verifies the contrast of text that sits on a gradient, which axe cannot judge. Each text colour is compared
     * with both ends of each gradient it can sit on.
     */
    verifyGradientContrast() {
        const pairs = [
            ['--text', '--hero-glow'],
            ['--text', '--page'],
            ['--text-muted', '--hero-glow'],
            ['--text-muted', '--page'],
            ['--text', '--stage-glow'],
            ['--text', '--stage-edge'],
        ];
        cy.window().then((win) => {
            const style = win.getComputedStyle(win.document.documentElement);
            const luminance = (name) => {
                const channels = style.getPropertyValue(name).trim().match(/[0-9a-f]{2}/gi).map((hex) => parseInt(hex, 16) / 255);
                const [red, green, blue] = channels.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
                return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
            };
            pairs.forEach(([text, background]) => {
                const [dim, bright] = [luminance(text), luminance(background)].sort((a, b) => a - b);
                expect((bright + 0.05) / (dim + 0.05), `${text} on ${background}`).to.be.at.least(4.5);
            });
        });
    }
}

export default new Accessibility();
