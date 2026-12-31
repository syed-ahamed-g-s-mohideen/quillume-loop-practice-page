import accessibility from '@testData/accessibility.json';
import { requireOneOf } from '@utils/actions';
import { findUnexpectedIncomplete, formatResults } from '@utils/axe';
import { contrastRatio } from '@utils/colour';

const AUDITS = ['rules', 'gradients'];

/**
 * Accessibility checks shared by every page.
 */
class Accessibility {
    /**
     * Checks the page as it is on screen.
     * @param {object} [config] - What to check.
     * @param {'rules'|'gradients'} [config.audit] - `rules`: the page breaks no WCAG 2.0, 2.1 or 2.2 A or AA rule of
     * any impact and has no unexpected incomplete result. `gradients`: the text that sits on gradients, which axe
     * cannot judge, is readable against both ends of each.
     * @throws {Error} When the audit is unknown.
     * @example
     * landingPage.checkAccessibility({ audit: 'gradients' });
     */
    checkAccessibility({ audit = 'rules' } = {}) {
        requireOneOf('audit', audit, AUDITS);
        if (audit === 'rules') this.#checkRules();
        else this.#checkGradientContrast();
    }

    /**
     * Scans the whole page with axe.
     */
    #checkRules() {
        cy.injectAxe();
        cy.window().then((win) =>
            win.axe.run(win.document, { runOnly: { type: 'tag', values: accessibility.tags } }).then((results) => {
                const violations = formatResults(results.violations);
                const unexpected = findUnexpectedIncomplete(
                    win.document,
                    results.incomplete,
                    accessibility.allowedIncomplete,
                );
                const unexpectedIncomplete = formatResults(unexpected, 'incomplete ');
                const allIncomplete = formatResults(results.incomplete, 'incomplete ');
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
     * Compares each element's computed text colour with both ends of the gradient behind it.
     */
    #checkGradientContrast() {
        cy.window().then((win) => {
            const rootStyle = win.getComputedStyle(win.document.documentElement);
            accessibility.onGradients.forEach(([selector, background]) => {
                const element = win.document.querySelector(selector);
                expect(element, `element ${selector}`).to.not.equal(null);
                const text = win.getComputedStyle(element).color;
                const ratio = contrastRatio(text, rootStyle.getPropertyValue(background).trim());
                expect(ratio, `${selector} on ${background}`).to.be.at.least(4.5);
            });
        });
    }
}

export default new Accessibility();
