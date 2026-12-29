import { test } from '@fixtures/uiTest';
import colours from '@testData/colours.json' with { type: 'json' };
import models from '@testData/models.json' with { type: 'json' };
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

const NOT_FOR_SALE = 'Quillume is a made-up brand, so nothing is for sale.';

test.describe('Store: choosing a phone', () => {
    for (const colour of colours) {
        /**
         * Test Description: Picks the colour and verifies that the page takes it.
         */
        test(`Shows the page in ${colour.name}`, TEST_TAG_REGRESSION, async ({ storePage }) => {
            await storePage.open();
            await storePage.chooseColour(colour.name);
            await storePage.verifyColour(colour);
        });
    }

    for (const model of models) {
        /**
         * Test Description: Picks the model from its card and verifies the buy panel.
         */
        test(`Fills the buy panel for ${model.card}`, TEST_TAG_SMOKE, async ({ storePage }) => {
            await storePage.open();
            await storePage.chooseFromCard(model.id);
            await storePage.verifyBuyPanel(model);
        });

        /**
         * Test Description: Verifies that the card and the comparison give the same figures.
         */
        test(`Gives one set of figures for ${model.card}`, TEST_TAG_REGRESSION, async ({ storePage }) => {
            await storePage.open();
            await storePage.verifyFigures(model);
        });
    }

    /**
     * Test Description: Presses Buy now, then changes the model and verifies that the message is cleared.
     */
    test('Says nothing is for sale', TEST_TAG_SMOKE, async ({ storePage }) => {
        // --- Step 1: Press Buy now ---
        await storePage.open();
        await storePage.verifyBuyMessage('');
        await storePage.buyNow();
        await storePage.verifyBuyMessage(NOT_FOR_SALE);

        // --- Step 2: Change the model ---
        await storePage.chooseInPanel('pro');
        await storePage.verifyBuyMessage('');
    });

    /**
     * Test Description: Verifies that the reviews are labelled as made up.
     */
    test('Labels the reviews as samples', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.open();
        await storePage.verifyReviewsAreLabelled();
    });

    /**
     * Test Description: Chooses models in the buy panel and on a card, and verifies that everything marks the same one.
     */
    test('Marks the chosen model everywhere', TEST_TAG_SMOKE, async ({ storePage }) => {
        const [lite, loop, pro] = models;

        // --- Step 1: Loop is chosen to begin with ---
        await storePage.open();
        await storePage.verifyChosen(loop);

        // --- Step 2: The buy panel ---
        await storePage.chooseInPanel(pro.id);
        await storePage.verifyChosen(pro);

        // --- Step 3: A click anywhere on a card ---
        await storePage.clickCard(lite.card);
        await storePage.verifyChosen(lite);
    });

    /**
     * Test Description: Rests the mouse on another card and verifies that the outline follows it and comes back.
     */
    test('Moves the outline with the mouse', TEST_TAG_REGRESSION, async ({ storePage, isMobile }) => {
        test.skip(isMobile, 'A finger does not hover');
        const [lite, loop] = models;

        await storePage.open();
        await storePage.verifyHighlight(loop.card);
        await storePage.hoverCard(lite.card);
        await storePage.verifyHighlight(lite.card);
        await storePage.verifyChosen(loop);
        await storePage.leaveCards();
        await storePage.verifyHighlight(loop.card);
    });

    /**
     * Test Description: Verifies that a swatch is ringed when reached by keyboard and not when clicked.
     */
    test('Rings a swatch for the keyboard only', TEST_TAG_REGRESSION, async ({ storePage }) => {
        await storePage.open();
        await storePage.arrowFromColour('Lagoon');
        await storePage.verifyColour(colours[0]);
        await storePage.verifyFocusRing('Graphite', 'solid');
        await storePage.chooseColour('Coral');
        await storePage.verifyFocusRing('Coral', 'none');
    });
});
