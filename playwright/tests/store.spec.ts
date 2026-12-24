import { test } from '@fixtures/uiTest';
import models from '@testData/models.json' with { type: 'json' };
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

const COLOURS = ['Graphite', 'Coral', 'Sand', 'Lagoon'];
const NOT_FOR_SALE = 'Quillume is a made-up brand, so nothing is for sale.';

test.describe('Store: choosing a phone', () => {
    for (const colour of COLOURS) {
        /**
         * Test Description: Picks the colour and verifies that the page takes it.
         */
        test(`Shows the page in ${colour}`, TEST_TAG_REGRESSION, async ({ storePage }) => {
            await storePage.open();
            await storePage.chooseColour(colour);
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
     * Test Description: Presses Buy Now, then changes the model and verifies that the message is cleared.
     */
    test('Says nothing is for sale', TEST_TAG_SMOKE, async ({ storePage }) => {
        // --- Step 1: Press Buy Now ---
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
});
