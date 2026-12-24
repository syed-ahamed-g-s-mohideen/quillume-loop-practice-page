import storePage from '@pages/storePage/storePage';
import models from '@testData/models.json';
import { TEST_TAG_REGRESSION, TEST_TAG_SMOKE } from '@utils/tags';

describe('Store: choosing a phone', () => {
    const colours = ['Graphite', 'Coral', 'Sand', 'Lagoon'];
    const notForSale = 'Quillume is a made-up brand, so nothing is for sale.';

    /**
     * Opens the page before each test.
     */
    beforeEach('Open the store', () => {
        storePage.open();
    });

    colours.forEach((colour) => {
    /**
     * Test Description: Picks the colour and verifies that the page takes it.
     */
        it(`Shows the page in ${colour}`, TEST_TAG_REGRESSION, () => {
            storePage.chooseColour(colour);
            storePage.verifyColour(colour);
        });
    });

    models.forEach((model) => {
    /**
     * Test Description: Picks the model from its card and verifies the buy panel.
     */
        it(`Fills the buy panel for ${model.card}`, TEST_TAG_SMOKE, () => {
            storePage.chooseFromCard(model.id);
            storePage.verifyBuyPanel(model);
        });

        /**
         * Test Description: Verifies that the card and the comparison give the same figures.
         */
        it(`Gives one set of figures for ${model.card}`, TEST_TAG_REGRESSION, () => {
            storePage.verifyFigures(model);
        });
    });

    /**
     * Test Description: Presses Buy now, then changes the model and verifies that the message is cleared.
     */
    it('Says nothing is for sale', TEST_TAG_SMOKE, () => {
        // --- Step 1: Press Buy now ---
        storePage.verifyBuyMessage('');
        storePage.buyNow();
        storePage.verifyBuyMessage(notForSale);

        // --- Step 2: Change the model ---
        storePage.chooseInPanel('pro');
        storePage.verifyBuyMessage('');
    });

    /**
     * Test Description: Verifies that the reviews are labelled as made up.
     */
    it('Labels the reviews as samples', TEST_TAG_REGRESSION, () => {
        storePage.verifyReviewsAreLabelled();
    });

    /**
     * Test Description: Chooses models in the buy panel and on a card, and verifies that everything marks the same one.
     */
    it('Marks the chosen model everywhere', TEST_TAG_SMOKE, () => {
        const [lite, loop, pro] = models;

        // --- Step 1: Loop is chosen to begin with ---
        storePage.verifyChosen(loop);
        storePage.verifyHighlight(loop.card);

        // --- Step 2: The buy panel ---
        storePage.chooseInPanel(pro.id);
        storePage.verifyChosen(pro);

        // --- Step 3: A click anywhere on a card ---
        storePage.clickCard(lite.card);
        storePage.verifyChosen(lite);
        storePage.verifyBuyPanel(lite);
    });

    /**
     * Test Description: Moves the keyboard to another card and verifies that the outline follows it and comes back.
     */
    it('Moves the outline with the keyboard', TEST_TAG_REGRESSION, () => {
        const [lite, loop] = models;

        storePage.focusCard(lite.id);
        storePage.verifyHighlight(lite.card);
        storePage.verifyChosen(loop);
        storePage.leaveCard(lite.id);
        storePage.verifyHighlight(loop.card);
    });

    /**
     * Test Description: Verifies that a swatch is ringed for the keyboard and not for the mouse.
     */
    it('Rings a swatch for the keyboard only', TEST_TAG_REGRESSION, () => {
        storePage.pressColour('Coral');
        storePage.verifyFocusRing('none');
        storePage.keyOnColour('Coral');
        storePage.verifyFocusRing('solid');
    });
});
