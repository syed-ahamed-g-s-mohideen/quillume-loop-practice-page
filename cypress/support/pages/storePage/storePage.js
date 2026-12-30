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
     * @param {object} colour - Colour from the test data.
     */
    verifyColour(colour) {
        cy.get('html')
            .should('have.attr', 'data-colour', colour.id)
            .and(($html) => {
                expect($html[0].ownerDocument.defaultView.getComputedStyle($html[0]).getPropertyValue('--phone-body').trim()).to.equal(colour.body);
            });
        cy.get(selectors.colourName).should(($names) => {
            expect([...$names].map((name) => name.textContent)).to.deep.equal([colour.name, colour.name]);
        });
        cy.get(selectors.phoneShell).should('have.css', 'fill', colour.fill);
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
     * Verifies that a model's card, comparison column, and (for Loop) Specifications section agree.
     * @param {object} model - Model from the test data.
     */
    verifyFigures(model) {
        const title = new RegExp(`^${model.card}$`);
        cy.contains(`${selectors.modelCard} h3`, title)
            .closest(selectors.modelCard)
            .should('contain.text', `${model.memory} + ${model.storage}`)
            .and('contain.text', `${model.screen}, ${model.refresh} screen`)
            .and('contain.text', `${model.battery}, ${model.charging}`)
            .find(selectors.cardPrice)
            .should('have.text', model.price);
        cy.get(selectors.tableHeads).then(($heads) => {
            const column = [...$heads].map((head) => head.textContent).indexOf(model.column);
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
     * Presses Buy now.
     */
    buyNow() {
        cy.get(selectors.buyNow).click();
    }

    /**
     * Verifies the message under Buy now.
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
    /**
     * Clicks a model's card away from its button.
     * @param {string} card - Name on the card.
     */
    clickCard(card) {
        cy.contains(selectors.cardTitle, new RegExp(`^${card}$`)).click();
    }

    /**
     * Moves the keyboard to the button of a card.
     * @param {string} id - Model id.
     */
    focusCard(id) {
        cy.get(selectors.chooseModel(id)).focus();
    }

    /**
     * Moves the keyboard away from the button of a card.
     * @param {string} id - Model id.
     */
    leaveCard(id) {
        cy.get(selectors.chooseModel(id)).blur();
    }

    /**
     * Verifies which model the cards and the comparison mark as chosen.
     * @param {object} model - Model from the test data.
     */
    verifyChosen(model) {
        cy.get(selectors.pressed).should('have.length', 1).and('have.attr', 'data-model', model.id);
        cy.get(selectors.chosenHeads).should('have.length', 1).and('have.text', model.column);
    }

    /**
     * Verifies that one card, and only that one, is outlined.
     * @param {string} card - Name on the card.
     */
    verifyHighlight(card) {
        cy.get(selectors.modelCard).should(($cards) => {
            const outlines = [...$cards].map((element) => element.ownerDocument.defaultView.getComputedStyle(element).borderTopColor);
            const names = [...$cards].map((element) => element.querySelector('h3').textContent);
            expect(names.filter((name, index) => outlines[index] === 'rgb(79, 209, 197)'), 'outlined cards').to.deep.equal([card]);
        });
    }
    /**
     * Presses on a colour as a mouse does.
     * @param {string} colour - Colour name, e.g. 'Coral'.
     */
    pressColour(colour) {
        cy.get(selectors.colour(colour.toLowerCase())).trigger('pointerdown');
        cy.get(selectors.colour(colour.toLowerCase())).focus();
    }

    /**
     * Sends a key to the focused colour.
     * @param {string} colour - Colour name.
     */
    keyOnColour(colour) {
        cy.get(selectors.colour(colour.toLowerCase())).trigger('keydown', { key: 'Shift' });
    }

    /**
     * Verifies whether the swatch holding the focus is ringed.
     * @param {'solid'|'none'} style - 'solid' with a ring, 'none' without.
     */
    verifyFocusRing(style) {
        cy.get(selectors.focusedSwatch).should('have.css', 'outline-style', style);
    }
}

export default new StorePage();
