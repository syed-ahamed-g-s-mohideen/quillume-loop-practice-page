import { setMotionPreference } from '@utils/motion';

import selectors from './selectors';

/**
 * Colours, models, comparison and the buy panel.
 */
class StorePage {
    /**
     * Opens the page with reduced motion, so nothing fades or slides under a click.
     * The motion itself has its own tests.
     */
    open() {
        setMotionPreference('reduce');
        cy.visit('/');
        cy.get(selectors.buyNow).should('exist');
    }

    /**
     * Picks a colour.
     * @param {string} colour - Colour name, e.g. 'Coral'.
     */
    chooseColour(colour) {
        cy.get(selectors.colour(colour.toLowerCase())).check();
    }

    /**
     * Verifies that the whole page took the colour.
     * @param {string} colour - Colour name.
     */
    verifyColour(colour) {
        cy.get('html').should('have.attr', 'data-colour', colour.toLowerCase());
        cy.get(selectors.colourName).should(($names) => {
            expect([...$names].map((name) => name.textContent)).to.deep.equal([colour, colour]);
        });
    }

    /**
     * Picks a model with the button on its card.
     * @param {string} id - Model id.
     */
    chooseFromCard(id) {
        cy.get(selectors.chooseModel(id)).click();
    }

    /**
     * Picks a model in the buy panel.
     * @param {string} id - Model id.
     */
    chooseInPanel(id) {
        cy.get(selectors.model(id)).check();
    }

    /**
     * Verifies everything the buy panel says about a model.
     * @param {object} model - Model from the test data.
     */
    verifyBuyPanel(model) {
        cy.get(selectors.model(model.id)).should('be.checked');
        cy.get(selectors.buyName).should('have.text', model.name);
        cy.get(selectors.buyConfig).should('have.text', `${model.memory} + ${model.storage}`);
        cy.get(selectors.buyPrice).should('have.text', model.price);
        cy.get(selectors.buyArt).should('have.attr', 'href', model.art);
    }

    /**
     * Verifies that a model's card and its column in the comparison agree.
     * @param {object} model - Model from the test data.
     */
    verifyFigures(model) {
        const title = new RegExp(`^${model.card}$`);
        cy.contains(`${selectors.modelCard} h3`, title).closest(selectors.modelCard).should('contain.text', `${model.memory} + ${model.storage}`).find(selectors.cardPrice).should('have.text', model.price);
        cy.get(selectors.tableHeads).then(($heads) => {
            const column = [...$heads].map((head) => head.textContent).indexOf(model.column);
            [['Price', model.price], ['Memory', model.memory], ['Storage', model.storage], ['Cameras', model.cameras]].forEach(([row, value]) => {
                cy.contains(selectors.tableRows, row).children().eq(column).should('have.text', value);
            });
        });
    }

    /**
     * Presses Buy Now.
     */
    buyNow() {
        cy.get(selectors.buyNow).click();
    }

    /**
     * Verifies the message under Buy Now.
     * @param {string} message - Expected text, empty for none.
     */
    verifyBuyMessage(message) {
        cy.get(selectors.buyMessage).should('have.text', message);
    }

    /**
     * Verifies that the reviews say they are made up.
     */
    verifyReviewsAreLabelled() {
        cy.get(selectors.reviews).should('contain.text', 'Made up to show the layout');
    }
}

export default new StorePage();
