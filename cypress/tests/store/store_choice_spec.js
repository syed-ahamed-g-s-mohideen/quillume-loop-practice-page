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
     * Test Description: The defaults are chosen.
     */
    it('Starts with the Lagoon Loop chosen', TEST_TAG_REGRESSION, () => {
        storePage.checkColour(lagoon);
        storePage.checkSelection({ model: loop, outlined: loop.card });
        storePage.checkBuyPanel({ model: loop, message: '' });
    });

    colours.forEach((colour) => {
        /**
         * Test Description: A colour keeps the model.
         */
        it(`Shows the page in ${colour.name}`, TEST_TAG_REGRESSION, () => {
            storePage.configurePhone({ colour: colour.name });
            storePage.checkColour(colour);
            storePage.checkSelection({ model: loop });
        });
    });

    models.forEach((model) => {
        /**
         * Test Description: A card fills the buy panel.
         */
        it(`Fills the buy panel for ${model.card}`, TEST_TAG_SMOKE, () => {
            storePage.configurePhone({ model: model.id, via: 'button' });
            storePage.checkBuyPanel({ model, message: '', isInViewport: true, isFocused: true });
            storePage.checkSelection({ model });
        });

        /**
         * Test Description: Card and comparison figures match.
         */
        it(`Gives one set of figures for ${model.card}`, TEST_TAG_REGRESSION, () => {
            storePage.checkFigures(model);
        });
    });

    /**
     * Test Description: A new model clears the message.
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
     * Test Description: Reviews are labelled made up.
     */
    it('Labels the reviews as samples', TEST_TAG_REGRESSION, () => {
        storePage.checkReviews(reviews);
    });

    /**
     * Test Description: Every mark follows the model.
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
     * Test Description: A card click stays put.
     */
    it('Stays at the cards when one is clicked away from its button', TEST_TAG_REGRESSION, () => {
        storePage.configurePhone({ model: pro.id, via: 'card' });
        storePage.checkBuyPanel({ model: pro, isInViewport: false });
    });

    /**
     * Test Description: A model change keeps the colour.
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
     * Test Description: Space on a card button chooses it.
     */
    it('Chooses a model from its card by keyboard', TEST_TAG_REGRESSION, () => {
        storePage.configurePhone({ model: pro.id, via: 'keyboard' });
        storePage.checkBuyPanel({ model: pro, isInViewport: true, isFocused: true });
        storePage.checkSelection({ model: pro });
    });

    /**
     * Test Description: Arrow keys change colour and model.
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
     * Test Description: The outline follows keyboard focus.
     */
    it('Moves the outline with the keyboard', TEST_TAG_REGRESSION, () => {
        storePage.configureCard({ model: lite.id, isFocused: true });
        storePage.checkSelection({ model: loop, outlined: lite.card });
        storePage.configureCard({ model: lite.id, isFocused: false });
        storePage.checkSelection({ model: loop, outlined: loop.card });
    });

    /**
     * Test Description: Only the keyboard rings a swatch.
     */
    it('Rings a swatch for the keyboard only', TEST_TAG_REGRESSION, () => {
        storePage.configurePhone({ colour: coral.name });
        storePage.checkSwatch({ colour: coral.name, ring: 'none' });
        storePage.configurePhone({ keyboard: { group: 'colour', value: coral.id, key: 'ArrowRight' } });
        storePage.checkSwatch({ colour: colours[2].name, ring: 'solid' });
        storePage.configurePhone({ colour: graphite.name });
        storePage.checkSwatch({ colour: graphite.name, ring: 'none' });
    });
});
