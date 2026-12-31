const selectors = {
    root: 'html', // Carries the chosen colour
    /**
     * Colour choice.
     * @param {string} value - Colour id.
     * @returns {string} Its selector.
     */
    colour: (value) => `input[name="colour"][value="${value}"]`,
    checkedColour: 'input[name="colour"]:checked', // The colour that is on
    colourName: '.colour-name', // Name of the chosen colour, shown twice
    phoneShell: '#phone-shell', // Shared body shape painted with --phone-body
    /**
     * Colour choice with its label.
     * @param {string} value - Colour id.
     * @returns {string} Its selector.
     */
    swatch: (value) => `.swatch:has(input[name="colour"][value="${value}"])`,
    /**
     * Model choice in the buy panel.
     * @param {string} id - Model id.
     * @returns {string} Its selector.
     */
    model: (id) => `input[name="model"][value="${id}"]`,
    checkedModel: 'input[name="model"]:checked', // The model that is on
    /**
     * Button on a model card.
     * @param {string} id - Model id.
     * @returns {string} Its selector.
     */
    chooseModel: (id) => `.choose-model[data-model="${id}"]`,
    modelCard: '.model-card', // One model
    selectedCard: '.model-card.selected', // Card of the chosen model
    cardPrice: '.price', // Price on a card
    cardTitle: '.model-card h3', // Name on a card
    chosenHeads: '.compare-table thead th.selected', // Heading of the chosen model's column
    chosenCells: '.compare-table .selected', // Every cell of the chosen model's column
    pressed: '.choose-model[aria-pressed="true"]', // Button of the chosen model
    unpressed: '.choose-model[aria-pressed="false"]', // Buttons of the other models
    tableHeads: '.compare-table thead th', // Columns of the comparison
    tableRows: '.compare-table tbody tr', // Rows of the comparison
    pricing: '#pricing', // The buy panel
    specs: '#specs', // Specifications section for the standard Loop model
    buyName: '#buy-name',
    buyConfig: '#buy-config',
    buyPrice: '#buy-price',
    buyArt: '#buy-phone', // Drawing of the chosen phone
    buyNow: '#buy-now',
    buyMessage: '#buy-message',
    reviews: '#reviews',
    reviewAuthors: '#review-carousel figcaption',
    reviewRatings: '#review-carousel .rating',
};

export default selectors;
