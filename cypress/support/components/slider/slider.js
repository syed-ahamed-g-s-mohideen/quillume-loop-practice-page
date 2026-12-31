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
     * @param {object} [config] - Arrow or dot.
     * @param {'next'|'previous'} [config.direction] - The arrow to click.
     * @param {number} [config.review] - The dot to click, from 1.
     * @throws {Error} On two controls or an unknown direction.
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
     * Checks the slider's content and movement.
     * @param {object} [expected] - Expected state.
     * @param {string} [expected.author] - Author text shown.
     * @param {string} [expected.rating] - Stars in words.
     * @param {number} [expected.review] - Marked dot, from 1.
     * @param {number} [expected.count] - Number of reviews.
     * @param {'moves'|'still'} [expected.movement] - Whether it moves unaided.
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
        switch (movement) {
            case 'moves':
                this.#checkMovesOn();
                break;
            case 'still':
                this.#checkStaysStill();
                break;
        }
    }

    /**
     * Checks the slide changes by itself.
     */
    #checkMovesOn() {
        cy.get(selectors.current).invoke('text').then((shown) => {
            cy.get(selectors.current, { timeout: 10000 }).should('not.have.text', shown);
        });
    }

    /**
     * Checks the slide stays.
     */
    #checkStaysStill() {
        // Only time shows that nothing moved.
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
