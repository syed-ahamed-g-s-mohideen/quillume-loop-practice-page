import selectors from './selectors';

/**
 * The auto-playing slider of sample reviews.
 */
class Slider {
    /**
     * Moves the slider forwards.
     */
    nextSlide() {
        cy.get(selectors.root).find(selectors.next).click();
    }

    /**
     * Moves the slider back.
     */
    previousSlide() {
        cy.get(selectors.root).find(selectors.previous).click();
    }

    /**
     * Jumps to a slide with its indicator.
     * @param {string} label - Label of the indicator, e.g. 'Review 3'.
     */
    showSlide(label) {
        cy.get(selectors.root).find(`[aria-label="${label}"]`).click();
    }

    /**
     * Verifies what the slider shows. Waits long enough for it to move on by itself.
     * @param {string} text - Text the current slide must hold.
     */
    verifySlide(text) {
        cy.get(selectors.current, { timeout: 10000 }).should('contain.text', text);
    }

    /**
     * Verifies that the slider leaves the slide it is on without being touched.
     */
    verifyMovesOn() {
        cy.get(selectors.current).invoke('text').then((shown) => {
            cy.get(selectors.current, { timeout: 10000 }).should('not.have.text', shown);
        });
    }

    /**
     * Verifies that the slider does not move for longer than it needs to.
     */
    verifyStaysStill() {
        // Only time can show that nothing moved. A slide already on its way gets a second to arrive.
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(1000);
        cy.get(selectors.current).invoke('text').then((shown) => {
            // eslint-disable-next-line cypress/no-unnecessary-waiting
            cy.wait(4500);
            cy.get(selectors.current).should('have.text', shown);
        });
    }
}

export default new Slider();
