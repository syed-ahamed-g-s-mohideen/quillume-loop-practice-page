import accessibility from '@testData/accessibility.json';

/**
 * Formats axe results as "impact id: element" lines.
 * @param {object[]} results - Results from axe.run (violations or incomplete).
 * @param {string} [prefix] - Optional label prefix, e.g. 'incomplete '.
 * @returns {string[]} Formatted entries.
 */
function formatResults(results, prefix = '') {
    return results.flatMap(({ id, impact, nodes }) =>
        nodes.map((node) => `${prefix}${impact ?? 'unknown'} ${id}: ${node.target.join(' ')}`),
    );
}

/**
 * Filters incomplete axe results down to those not covered by the known allowlist.
 * @param {Document} doc - The document being scanned.
 * @param {object[]} incomplete - Incomplete entries from axe.run.
 * @returns {object[]} Unexpected incomplete entries.
 */
function findUnexpectedIncomplete(doc, incomplete) {
    return incomplete.flatMap(({ id, impact, nodes }) => {
        const allowed = accessibility.allowedIncomplete[id] ?? [];
        const unexpected = nodes.filter((node) => {
            const element = doc.querySelector(node.target[0]);
            return !allowed.some((container) => element?.closest(container));
        });
        return unexpected.length ? [{ id, impact, nodes: unexpected }] : [];
    });
}

/**
 * Accessibility checks shared by every page.
 */
class Accessibility {
    /**
     * Verifies that the page breaks no WCAG 2.0/2.1/2.2 A or AA rule of any impact, and has no unexpected
     * incomplete results outside the known gradient, overlap and non-text containers.
     */
    verifyAccessibility() {
        cy.injectAxe();
        cy.window().then((win) =>
            win.axe.run(win.document, { runOnly: { type: 'tag', values: accessibility.tags } }).then((results) => {
                const violations = formatResults(results.violations);
                const allIncomplete = formatResults(results.incomplete, 'incomplete ');
                const unexpectedIncomplete = formatResults(findUnexpectedIncomplete(win.document, results.incomplete), 'incomplete ');
                if (allIncomplete.length) cy.task('log', allIncomplete.join('\n'));
                if (violations.length || unexpectedIncomplete.length) {
                    cy.task('log', [...violations, ...unexpectedIncomplete].join('\n'));
                }
                expect(violations, 'accessibility violations').to.deep.equal([]);
                expect(unexpectedIncomplete, 'unexpected incomplete accessibility checks').to.deep.equal([]);
            }),
        );
    }

    /**
     * Verifies the contrast of actual text elements sitting on gradients, which axe cannot judge. Each element's
     * computed text colour is compared with both ends of the gradient behind it.
     */
    verifyGradientContrast() {
        const pairs = [
            ['#home h1', '--hero-glow'],
            ['#home h1', '--page'],
            ['#home .hero-note', '--hero-glow'],
            ['#home .hero-note', '--page'],
            ['#spin-title', '--stage-glow'],
            ['#spin-title', '--stage-edge'],
            ['#spin .captions .current', '--stage-glow'],
            ['#spin .captions .current', '--stage-edge'],
            ['#inside-title', '--stage-glow'],
            ['#inside-title', '--stage-edge'],
            ['#inside .captions .current', '--stage-glow'],
            ['#inside .captions .current', '--stage-edge'],
        ];
        cy.window().then((win) => {
            const rootStyle = win.getComputedStyle(win.document.documentElement);
            const luminance = (colour) => {
                const channels = colour.startsWith('#')
                    ? colour.match(/[0-9a-f]{2}/gi).map((hex) => parseInt(hex, 16) / 255)
                    : colour.match(/\d+(\.\d+)?/g).slice(0, 3).map((value) => Number(value) / 255);
                const [red, green, blue] = channels.map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
                return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
            };
            pairs.forEach(([selector, background]) => {
                const element = win.document.querySelector(selector);
                expect(element, `element ${selector}`).to.not.equal(null);
                const foreground = win.getComputedStyle(element).color;
                const [dim, bright] = [luminance(foreground), luminance(rootStyle.getPropertyValue(background).trim())].sort((a, b) => a - b);
                expect((bright + 0.05) / (dim + 0.05), `${selector} on ${background}`).to.be.at.least(4.5);
            });
        });
    }
}

export default new Accessibility();
