import selectors from './selectors';

/**
 * The auto-playing sliders: features and reviews.
 */
class Slider {
    /**
     * Moves a slider forwards.
     * @param {'features'|'reviews'} name - Which slider.
     */
    nextSlide(name) {
        cy.get(selectors[name].root).find(selectors.next).click();
    }

    /**
     * Moves a slider back.
     * @param {'features'|'reviews'} name - Which slider.
     */
    previousSlide(name) {
        cy.get(selectors[name].root).find(selectors.previous).click();
    }

    /**
     * Jumps to a slide with its indicator.
     * @param {'features'|'reviews'} name - Which slider.
     * @param {string} label - Label of the indicator, e.g. 'Battery'.
     */
    showSlide(name, label) {
        cy.get(selectors[name].root).find(`[aria-label="${label}"]`).click();
    }

    /**
     * Verifies what a slider shows. Waits long enough for it to move on by itself.
     * @param {'features'|'reviews'} name - Which slider.
     * @param {string} text - Text the current slide must hold.
     */
    verifySlide(name, text) {
        cy.get(selectors[name].current, { timeout: 10000 }).should('contain.text', text);
    }

    /**
     * Verifies that a slider leaves the slide it is on without being touched.
     * @param {'features'|'reviews'} name - Which slider.
     */
    verifyMovesOn(name) {
        cy.get(selectors[name].current).invoke('text').then((shown) => {
            cy.get(selectors[name].current, { timeout: 10000 }).should('not.have.text', shown);
        });
    }

    /**
     * Verifies that neither slider moves for longer than either needs to.
     */
    verifyBothStayStill() {
        // Only time can show that nothing moved. A slide already on its way gets a second to arrive.
        // eslint-disable-next-line cypress/no-unnecessary-waiting
        cy.wait(1000);
        [selectors.features.current, selectors.reviews.current].forEach((current) => {
            cy.get(current).invoke('text').then((shown) => {
                // eslint-disable-next-line cypress/no-unnecessary-waiting
                cy.wait(5500);
                cy.get(current).should('have.text', shown);
            });
        });
    }
}

export default new Slider();
