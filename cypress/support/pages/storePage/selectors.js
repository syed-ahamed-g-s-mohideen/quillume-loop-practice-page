const selectors = {
    colour: (value) => `input[name="colour"][value="${value}"]`, // Colour choice
    colourName: '.colour-name', // Name of the chosen colour, shown twice
    phoneShell: '#phone-shell', // Shared body shape painted with --phone-body
    focusedSwatch: '.swatch:focus-within', // Swatch holding the focus
    model: (id) => `input[name="model"][value="${id}"]`, // Model choice in the buy panel
    chooseModel: (id) => `.choose-model[data-model="${id}"]`, // Button on a model card
    modelCard: '.model-card', // One model
    cardPrice: '.price', // Price on a card
    cardTitle: '.model-card h3', // Name on a card
    chosenHeads: '.compare-table thead th.selected', // Heading of the chosen model's column
    pressed: '.choose-model[aria-pressed="true"]', // Button of the chosen model
    tableHeads: '.compare-table thead th', // Columns of the comparison
    tableRows: '.compare-table tbody tr', // Rows of the comparison
    specs: '#specs', // Specifications section for the standard Loop model
    buyName: '#buy-name',
    buyConfig: '#buy-config',
    buyPrice: '#buy-price',
    buyArt: '#buy-phone', // Drawing of the chosen phone
    buyNow: '#buy-now',
    buyMessage: '#buy-message',
    reviews: '#reviews',
};

export default selectors;
