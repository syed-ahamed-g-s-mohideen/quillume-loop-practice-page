import storePage from '@pages/storePage/storePage';
import colours from '@testData/colours.json';
import models from '@testData/models.json';
import reviews from '@testData/reviews.json';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Store: choosing a phone', () => {
    const notForSale = 'Quillume is a made-up brand, so nothing is for sale.';
    const [lite, loop, pro] = models;
    const [graphite, coral, , lagoon] = colours;

    /**
     * Opens the page before each test.
     */
    beforeEach('Open the store', () => {
        storePage.open();
    });

    /**
     * Test Description: Verifies what is chosen before the visitor touches anything.
     */
    it('Starts with the Lagoon Loop chosen', TEST_TAG_REGRESSION, () => {
        storePage.checkColour(lagoon);
        storePage.checkSelection({ model: loop, outlined: loop.card });
        storePage.checkBuyPanel({ model: loop, message: '' });
    });

    colours.forEach((colour) => {
        /**
         * Test Description: Picks the colour and verifies that the page takes it and keeps the model.
         */
        it(`Shows the page in ${colour.name}`, TEST_TAG_REGRESSION, () => {
            storePage.configurePhone({ colour: colour.name });
            storePage.checkColour(colour);
            storePage.checkSelection({ model: loop });
        });
    });

    models.forEach((model) => {
        /**
         * Test Description: Picks the model from its card and verifies the buy panel, and that the focus went there.
         */
        it(`Fills the buy panel for ${model.card}`, TEST_TAG_SMOKE, () => {
            storePage.configurePhone({ model: model.id, via: 'button' });
            storePage.checkBuyPanel({ model, message: '', isInViewport: true, isFocused: true });
            storePage.checkSelection({ model });
        });

        /**
         * Test Description: Verifies that the card and the comparison give the same figures.
         */
        it(`Gives one set of figures for ${model.card}`, TEST_TAG_REGRESSION, () => {
            storePage.checkFigures(model);
        });
    });

    /**
     * Test Description: Presses Buy now, then changes the model and verifies that the message is cleared.
     */
    it('Says nothing is for sale', TEST_TAG_SMOKE, () => {
        // --- Step 1: Press Buy now ---
        storePage.checkBuyPanel({ message: '' });
        storePage.configurePhone({ isBought: true });
        storePage.checkBuyPanel({ model: loop, message: notForSale });

        // --- Step 2: Change the model ---
        storePage.configurePhone({ model: pro.id });
        storePage.checkBuyPanel({ model: pro, message: '' });
    });

    /**
     * Test Description: Verifies that the reviews are labelled as made up.
     */
    it('Labels the reviews as samples', TEST_TAG_REGRESSION, () => {
        storePage.checkReviews(reviews);
    });

    /**
     * Test Description: Chooses models in the buy panel and on a card, and verifies that everything marks the same one.
     */
    it('Marks the chosen model everywhere', TEST_TAG_SMOKE, () => {
        // --- Step 1: Loop is chosen to begin with ---
        storePage.checkSelection({ model: loop, outlined: loop.card });

        // --- Step 2: The buy panel ---
        storePage.configurePhone({ model: pro.id });
        storePage.checkSelection({ model: pro });

        // --- Step 3: A click on a card, away from its button ---
        storePage.configurePhone({ model: lite.id, via: 'card' });
        storePage.checkSelection({ model: lite });
        storePage.checkBuyPanel({ model: lite });
    });

    /**
     * Test Description: Clicks a card away from its button and verifies that the visitor is not taken elsewhere.
     */
    it('Stays at the cards when one is clicked away from its button', TEST_TAG_REGRESSION, () => {
        storePage.configurePhone({ model: pro.id, via: 'card' });
        storePage.checkBuyPanel({ model: pro, isInViewport: false });
    });

    /**
     * Test Description: Changes the model after the colour and verifies that the colour stays.
     */
    it('Keeps the colour when the model changes', TEST_TAG_REGRESSION, () => {
        storePage.configurePhone({ colour: coral.name, model: pro.id });
        storePage.checkColour(coral);
        storePage.checkSelection({ model: pro });
        storePage.configurePhone({ model: lite.id, via: 'button' });
        storePage.checkColour(coral);
        storePage.checkBuyPanel({ model: lite });
    });

    /**
     * Test Description: Presses Enter on a card's button and verifies that it chooses and leads to the buy panel.
     */
    it('Chooses a model from its card by keyboard', TEST_TAG_REGRESSION, () => {
        storePage.configurePhone({ model: pro.id, via: 'keyboard' });
        storePage.checkBuyPanel({ model: pro, isInViewport: true, isFocused: true });
        storePage.checkSelection({ model: pro });
    });

    /**
     * Test Description: Moves through the colours and the models with the arrow keys.
     */
    it('Changes colour and model with the arrow keys', TEST_TAG_REGRESSION, () => {
        storePage.configurePhone({ keyboard: { group: 'colour', value: lagoon.id, key: 'ArrowRight' } });
        storePage.checkColour(graphite);
        storePage.configurePhone({ keyboard: { group: 'model', value: loop.id, key: 'ArrowRight' } });
        storePage.checkBuyPanel({ model: pro, isFocused: true });
        storePage.configurePhone({ keyboard: { group: 'model', value: pro.id, key: 'ArrowLeft' } });
        storePage.checkBuyPanel({ model: loop, isFocused: true });
        storePage.checkSelection({ model: loop });
    });

    /**
     * Test Description: Moves the keyboard to another card and verifies that the outline follows it and comes back.
     */
    it('Moves the outline with the keyboard', TEST_TAG_REGRESSION, () => {
        storePage.configureCard({ model: lite.id, isFocused: true });
        storePage.checkSelection({ model: loop, outlined: lite.card });
        storePage.configureCard({ model: lite.id, isFocused: false });
        storePage.checkSelection({ model: loop, outlined: loop.card });
    });

    /**
     * Test Description: Verifies that a swatch is ringed for the keyboard and not for the mouse.
     */
    it('Rings a swatch for the keyboard only', TEST_TAG_REGRESSION, () => {
        storePage.configurePhone({ colour: coral.name });
        storePage.checkSwatch({ colour: coral.name, ring: 'none' });
        storePage.configurePhone({ keyboard: { group: 'colour', value: coral.id, key: 'ArrowRight' } });
        storePage.checkSwatch({ colour: colours[2].name, ring: 'solid' });
    });
});
