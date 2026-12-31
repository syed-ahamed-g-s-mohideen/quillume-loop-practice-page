import { requireOneOf } from '@utils/actions';

import selectors from './selectors';

const DIRECTIONS = ['next', 'previous'];
const MOVEMENTS = ['moves', 'still'];

/**
 * The auto-playing slider of sample reviews.
 */
class Slider {
    /**
     * Moves the slider with an arrow or a dot.
     * @param {object} [config] - Which control to use. Give one of the two.
     * @param {'next'|'previous'} [config.direction] - The arrow to click.
     * @param {number} [config.review] - The dot to click, from 1.
     * @throws {Error} When both are given or the direction is unknown.
     * @example
     * slider.configureSlide({ review: 3 });
     */
    configureSlide({ direction, review } = {}) {
        requireOneOf('direction', direction, DIRECTIONS);
        if (direction !== undefined && review !== undefined) throw new Error('Give a direction or a review, not both.');
        if (direction !== undefined) cy.get(selectors[direction]).click();
        if (review !== undefined) cy.get(selectors.indicator(review)).click();
    }

    /**
     * Checks what the slider shows and whether it moves on by itself.
     * @param {object} [expected] - What should be true. A key left out is not checked.
     * @param {string} [expected.author] - Text the author line of the review on show must hold.
     * @param {string} [expected.rating] - Stars of the review on show, in words.
     * @param {number} [expected.review] - Number of the only marked dot, from 1.
     * @param {number} [expected.count] - How many reviews and dots there are.
     * @param {'moves'|'still'} [expected.movement] - Whether it leaves the review it is on without being touched.
     * @throws {Error} When the movement is unknown.
     */
    checkSlider({ author, rating, review, count, movement } = {}) {
        requireOneOf('movement', movement, MOVEMENTS);
        // Long enough for the slider to move on by itself.
        if (author !== undefined) cy.get(selectors.current, { timeout: 10000 }).should('contain.text', author);
        if (rating !== undefined) cy.get(selectors.rating).should('have.text', rating);
        if (review !== undefined) {
            cy.get(selectors.currentIndicator)
                .should('have.length', 1)
                .and('have.attr', 'aria-label', `Review ${review}`);
        }
        if (count !== undefined) {
            cy.get(selectors.slides).should('have.length', count);
            cy.get(selectors.indicators).should('have.length', count);
        }
        if (movement === 'moves') this.#checkMovesOn();
        if (movement === 'still') this.#checkStaysStill();
    }

    /**
     * Checks that the slider leaves the slide it is on without being touched.
     */
    #checkMovesOn() {
        cy.get(selectors.current).invoke('text').then((shown) => {
            cy.get(selectors.current, { timeout: 10000 }).should('not.have.text', shown);
        });
    }

    /**
     * Checks that the slider does not move for longer than it needs to.
     */
    #checkStaysStill() {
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
