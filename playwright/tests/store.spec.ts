import { test } from '@fixtures/uiTest';
import colours from '@testData/colours.json' with { type: 'json' };
import models from '@testData/models.json' with { type: 'json' };
import reviews from '@testData/reviews.json' with { type: 'json' };
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

const NOT_FOR_SALE = 'Quillume is a made-up brand, so nothing is for sale.';
const [lite, loop, pro] = models;
const [graphite, coral, , lagoon] = colours;

test.describe('Store: choosing a phone', () => {
    /**
     * Opens the store before each test.
     */
    test.beforeEach(async ({ storePage }) => {
        await storePage.open();
    });

    /**
     * Test Description: Verifies what is chosen before the visitor touches anything.
     */
    test('Starts with the Lagoon Loop chosen', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.checkColour(lagoon);
        await storePage.checkSelection({ model: loop, outlined: loop.card });
        await storePage.checkBuyPanel({ model: loop, message: '' });
    });

    for (const colour of colours) {
        /**
         * Test Description: Picks the colour and verifies that the page takes it and keeps the model.
         */
        test(`Shows the page in ${colour.name}`, TEST_TAG_REGRESSION, async ({ storePage }) => {
            await storePage.configurePhone({ colour: colour.name });
            await storePage.checkColour(colour);
            await storePage.checkSelection({ model: loop });
        });
    }

    for (const model of models) {
        /**
         * Test Description: Picks the model from its card and verifies the buy panel, and that the focus went there.
         */
        test(`Fills the buy panel for ${model.card}`, TEST_TAG_SMOKE, async ({ storePage }) => {
            await storePage.configurePhone({ model: model.id, via: 'button' });
            await storePage.checkBuyPanel({ model, message: '', isInViewport: true, isFocused: true });
            await storePage.checkSelection({ model });
        });

        /**
         * Test Description: Verifies that the card and the comparison give the same figures.
         */
        test(`Gives one set of figures for ${model.card}`, TEST_TAG_REGRESSION, async ({ storePage }) => {
            await storePage.checkFigures(model);
        });
    }

    /**
     * Test Description: Presses Buy now, then changes the model and verifies that the message is cleared.
     */
    test('Says nothing is for sale', TEST_TAG_SMOKE, async ({ storePage }) => {
        // --- Step 1: Press Buy now ---
        await storePage.checkBuyPanel({ message: '' });
        await storePage.configurePhone({ isBought: true });
        await storePage.checkBuyPanel({ model: loop, message: NOT_FOR_SALE });

        // --- Step 2: Change the model ---
        await storePage.configurePhone({ model: pro.id });
        await storePage.checkBuyPanel({ model: pro, message: '' });
    });

    /**
     * Test Description: Verifies that the reviews are labelled as made up.
     */
    test('Labels the reviews as samples', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.checkReviews(reviews);
    });

    /**
     * Test Description: Chooses models in the buy panel and on a card, and verifies that everything marks the same one.
     */
    test('Marks the chosen model everywhere', TEST_TAG_SMOKE, async ({ storePage }) => {
        // --- Step 1: Loop is chosen to begin with ---
        await storePage.checkSelection({ model: loop, outlined: loop.card });

        // --- Step 2: The buy panel ---
        await storePage.configurePhone({ model: pro.id });
        await storePage.checkSelection({ model: pro });

        // --- Step 3: A click on a card, away from its button ---
        await storePage.configurePhone({ model: lite.id, via: 'card' });
        await storePage.checkSelection({ model: lite });
        await storePage.checkBuyPanel({ model: lite });
    });

    /**
     * Test Description: Clicks a card away from its button and verifies that the visitor is not taken elsewhere.
     */
    test('Stays at the cards when one is clicked away from its button', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.configurePhone({ model: pro.id, via: 'card' });
        await storePage.checkBuyPanel({ model: pro, isInViewport: false });
    });

    /**
     * Test Description: Changes the model after the colour and verifies that the colour stays.
     */
    test('Keeps the colour when the model changes', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.configurePhone({ colour: coral.name, model: pro.id });
        await storePage.checkColour(coral);
        await storePage.checkSelection({ model: pro });
        await storePage.configurePhone({ model: lite.id, via: 'button' });
        await storePage.checkColour(coral);
        await storePage.checkBuyPanel({ model: lite });
    });

    /**
     * Test Description: Presses Enter on a card's button and verifies that it chooses and leads to the buy panel.
     */
    test('Chooses a model from its card by keyboard', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.configurePhone({ model: pro.id, via: 'keyboard' });
        await storePage.checkBuyPanel({ model: pro, isInViewport: true, isFocused: true });
        await storePage.checkSelection({ model: pro });
    });

    /**
     * Test Description: Moves through the colours and the models with the arrow keys.
     */
    test('Changes colour and model with the arrow keys', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.configurePhone({ keyboard: { group: 'colour', value: lagoon.id, key: 'ArrowRight' } });
        await storePage.checkColour(graphite);
        await storePage.configurePhone({ keyboard: { group: 'model', value: loop.id, key: 'ArrowRight' } });
        await storePage.checkBuyPanel({ model: pro, isFocused: true });
        await storePage.configurePhone({ keyboard: { group: 'model', value: pro.id, key: 'ArrowLeft' } });
        await storePage.checkBuyPanel({ model: loop, isFocused: true });
        await storePage.checkSelection({ model: loop });
    });

    /**
     * Test Description: Moves the keyboard to another card and verifies that the outline follows it and comes back.
     */
    test('Moves the outline with the keyboard', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.configureCard({ model: lite.id, isFocused: true });
        await storePage.checkSelection({ model: loop, outlined: lite.card });
        await storePage.configureCard({ model: lite.id, isFocused: false });
        await storePage.checkSelection({ model: loop, outlined: loop.card });
    });

    /**
     * Test Description: Rests the mouse on another card and verifies that the outline follows it and comes back.
     */
    test('Moves the outline with the mouse', TEST_TAG_REGRESSION, async ({ storePage, isMobile }) => {
        test.skip(isMobile, 'A finger does not hover');

        await storePage.checkSelection({ outlined: loop.card });
        await storePage.configureCard({ model: lite.id, isHovered: true });
        await storePage.checkSelection({ model: loop, outlined: lite.card });
        await storePage.configureCard({ model: lite.id, isHovered: false });
        await storePage.checkSelection({ outlined: loop.card });
    });

    /**
     * Test Description: Verifies that a swatch is ringed for the keyboard and not for the mouse.
     */
    test('Rings a swatch for the keyboard only', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.configurePhone({ colour: coral.name });
        await storePage.checkSwatch({ colour: coral.name, ring: 'none' });
        await storePage.configurePhone({ keyboard: { group: 'colour', value: coral.id, key: 'ArrowRight' } });
        await storePage.checkSwatch({ colour: colours[2].name, ring: 'solid' });
    });
});
