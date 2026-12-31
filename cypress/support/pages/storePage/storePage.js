import { press, requireOneOf } from '@utils/actions';
import { isInViewport as isOnScreen } from '@utils/dom';
import { setMotionPreference } from '@utils/motion';

import selectors from './selectors';

const WAYS_TO_CHOOSE = ['panel', 'button', 'card', 'keyboard'];
const GROUPS = ['colour', 'model'];
const MARK = 'rgb(79, 209, 197)';

/**
 * Colours, models, comparison and the buy panel.
 */
class StorePage {
    /**
     * Opens the page with reduced motion.
     */
    open() {
        setMotionPreference('reduce');
        cy.visit('/');
        cy.get(selectors.buyNow).should('exist');
    }

    /**
     * Chooses colour and model, and buys, as asked.
     * @param {object} [config] - Choices.
     * @param {string} [config.colour] - Colour name, e.g. 'Coral'.
     * @param {string} [config.model] - Model id.
     * @param {'panel'|'button'|'card'|'keyboard'} [config.via] - Control that picks the model.
     * @param {{group: 'colour'|'model', value: string, key: string}} [config.keyboard] - Radio group, focused value
     * and key.
     * @param {boolean} [config.isBought] - Press Buy now afterwards.
     * @throws {Error} On an unknown `via` or group.
     * @example
     * storePage.configurePhone({ colour: 'Coral', model: 'pro', via: 'button', isBought: true });
     */
    configurePhone({ colour, model, via = 'panel', keyboard, isBought = false } = {}) {
        requireOneOf('via', via, WAYS_TO_CHOOSE);
        if (colour !== undefined) {
            cy.get(selectors.colour(colour.toLowerCase())).check();
            cy.get(selectors.checkedColour).should('have.value', colour.toLowerCase());
        }
        if (model !== undefined) {
            this.#chooseModel(model, via);
            cy.get(selectors.checkedModel).should('have.value', model);
        }
        if (keyboard !== undefined) this.#pressOnRadio(keyboard);
        if (isBought) {
            cy.get(selectors.buyNow).click();
            cy.get(selectors.buyMessage).should('not.have.text', '');
        }
    }

    /**
     * Takes the keyboard to the button of a card, or away from it.
     * @param {object} config - Which card and what to do there.
     * @param {string} config.model - Model id.
     * @param {boolean} [config.isFocused] - False removes focus.
     * @example
     * storePage.configureCard({ model: 'lite', isFocused: true });
     */
    configureCard({ model, isFocused }) {
        const button = selectors.chooseModel(model);
        switch (isFocused) {
            case true:
                cy.get(button).focus();
                cy.get(button).should('be.focused');
                break;
            case false:
                cy.get(button).blur();
                cy.get(button).should('not.be.focused');
                break;
        }
    }

    /**
     * Checks that the whole page took a colour.
     * @param {object} colour - Colour from the test data.
     */
    checkColour(colour) {
        cy.get(selectors.root)
            .should('have.attr', 'data-colour', colour.id)
            .and(($root) => {
                const style = $root[0].ownerDocument.defaultView.getComputedStyle($root[0]);
                expect(style.getPropertyValue('--phone-body').trim()).to.equal(colour.body);
            });
        cy.get(selectors.checkedColour).should('have.value', colour.id);
        cy.get(selectors.colourName).should(($names) => {
            expect([...$names].map((name) => name.textContent)).to.deep.equal([colour.name, colour.name]);
        });
        cy.get(selectors.phoneShell).should('have.css', 'fill', colour.fill);
    }

    /**
     * Checks what the buy panel says.
     * @param {object} [expected] - Expected state.
     * @param {object} [expected.model] - Model shown.
     * @param {string} [expected.message] - Buy message, or empty.
     * @param {boolean} [expected.isInViewport] - Whether the panel is on screen.
     * @param {boolean} [expected.isFocused] - Chosen radio is focused.
     * @example
     * storePage.checkBuyPanel({ model: models[2], message: '', isInViewport: true });
     */
    checkBuyPanel({ model, message, isInViewport, isFocused } = {}) {
        if (model !== undefined) {
            cy.get(selectors.model(model.id)).should('be.checked');
            cy.get(selectors.buyName).should('have.text', model.name);
            cy.get(selectors.buyConfig).should('have.text', `${model.memory} + ${model.storage}`);
            cy.get(selectors.buyPrice).should('have.text', model.price);
            cy.get(selectors.buyArt).should('have.attr', 'href', model.art);
        }
        if (message !== undefined) cy.get(selectors.buyMessage).should('have.text', message);
        if (isInViewport !== undefined) {
            cy.get(selectors.pricing).should(($panel) => {
                expect(isOnScreen($panel[0]), 'buy panel on screen').to.equal(isInViewport);
            });
        }
        if (isFocused) cy.focused().should('match', selectors.model(model.id));
    }

    /**
     * Checks the marked model and outlined card.
     * @param {object} [expected] - Expected state.
     * @param {object} [expected.model] - Only marked model.
     * @param {string} [expected.outlined] - Name on the only outlined card.
     */
    checkSelection({ model, outlined } = {}) {
        if (model !== undefined) this.#checkMarks(model);
        if (outlined === undefined) return;
        cy.get(selectors.modelCard).should(($cards) => {
            const names = [...$cards]
                .filter((card) => card.ownerDocument.defaultView.getComputedStyle(card).borderTopColor === MARK)
                .map((card) => card.querySelector('h3').textContent);
            expect(names, 'outlined cards').to.deep.equal([outlined]);
        });
    }

    /**
     * Checks a model is marked everywhere.
     * @param {object} model - Model from the test data.
     */
    checkFigures(model) {
        cy.contains(selectors.cardTitle, new RegExp(`^${model.card}$`))
            .closest(selectors.modelCard)
            .should('contain.text', `${model.memory} + ${model.storage}`)
            .and('contain.text', `${model.screen}, ${model.refresh} screen`)
            .and('contain.text', `${model.battery}, ${model.charging}`)
            .find(selectors.cardPrice)
            .should('have.text', model.price);
        cy.get(selectors.tableHeads).then(($heads) => {
            const column = [...$heads].map((head) => head.textContent).indexOf(model.column);
            expect(column, `column ${model.column}`).to.be.greaterThan(0);
            [
                ['Screen', model.screen],
                ['Refresh', model.refresh],
                ['Cameras', model.cameras],
                ['Battery', model.battery],
                ['Charging', model.charging],
                ['Memory', model.memory],
                ['Storage', model.storage],
                ['Price', model.price],
            ].forEach(([row, value]) => {
                cy.contains(selectors.tableRows, row).children().eq(column).should('have.text', value);
            });
        });
        if (model.id === 'loop') {
            cy.get(selectors.specs)
                .should('contain.text', model.screen)
                .and('contain.text', model.refresh)
                .and('contain.text', `${model.battery}, ${model.charging}`)
                .and('contain.text', `${model.memory} RAM, ${model.storage} storage`);
        }
    }

    /**
     * Checks the sample reviews and that they say they are made up.
     * @param {{author: string, rating: string}[]} reviews - Every review, in order.
     */
    checkReviews(reviews) {
        cy.get(selectors.reviews).should('contain.text', 'Made up to show the layout');
        cy.get(selectors.reviewAuthors).should(($authors) => {
            const shown = [...$authors].map((author) => author.textContent);
            expect(shown, 'authors').to.deep.equal(reviews.map((review) => review.author));
        });
        cy.get(selectors.reviewRatings).should(($ratings) => {
            const shown = [...$ratings].map((rating) => rating.textContent);
            expect(shown, 'ratings').to.deep.equal(reviews.map((review) => review.rating));
        });
    }

    /**
     * Checks the focused swatch and its ring.
     * @param {object} expected - What should be true.
     * @param {string} expected.colour - Chosen colour.
     * @param {'solid'|'none'} expected.ring - 'solid' or 'none'.
     */
    checkSwatch({ colour, ring }) {
        const value = colour.toLowerCase();
        cy.get(selectors.colour(value)).should('be.checked');
        cy.get(selectors.colour(value)).should('be.focused');
        cy.get(selectors.swatch(value)).should('have.css', 'outline-style', ring);
    }

    /**
     * Checks every control marking the model.
     * @param {object} model - Model from the test data.
     */
    #checkMarks(model) {
        cy.get(selectors.pressed).should('have.length', 1).and('have.attr', 'data-model', model.id);
        cy.get(selectors.unpressed).should('have.length', 2);
        cy.get(selectors.selectedCard).should('have.length', 1).and('have.attr', 'data-model', model.id);
        cy.get(selectors.chosenHeads).should('have.length', 1).and('have.text', model.column);
        cy.get(selectors.tableHeads).then(($heads) => {
            const column = [...$heads].map((head) => head.textContent).indexOf(model.column);
            cy.get(selectors.chosenCells).should(($cells) => {
                expect($cells, 'heading and one cell per row').to.have.length(9);
                expect([...$cells].every((cell) => cell.cellIndex === column), 'all in one column').to.equal(true);
            });
        });
    }

    /**
     * Chooses a model in one of the ways the page offers.
     * @param {string} model - Model id.
     * @param {'panel'|'button'|'card'|'keyboard'} via - The way.
     */
    #chooseModel(model, via) {
        switch (via) {
            case 'panel':
                cy.get(selectors.model(model)).check();
                break;
            case 'button':
                press(selectors.chooseModel(model));
                break;
            case 'keyboard':
                press(selectors.chooseModel(model), 'Space');
                break;
            case 'card':
                cy.get(`${selectors.modelCard}[data-model="${model}"] h3`).click();
                break;
        }
    }

    /**
     * Presses a key on a radio button.
     * @param {object} keyboard - Where and what.
     * @param {'colour'|'model'} keyboard.group - The radio group.
     * @param {string} keyboard.value - Focused radio.
     * @param {string} keyboard.key - Key to press.
     * @throws {Error} When the group is unknown.
     */
    #pressOnRadio({ group, value, key }) {
        requireOneOf('group', group, GROUPS);
        cy.get(selectors[group](value.toLowerCase())).focus();
        cy.press(key);
        if (key.startsWith('Arrow')) cy.focused().should('be.checked');
    }
}

export default new StorePage();
